/**
 * Single LLM seam for the matching pipeline.
 *
 * Backend is per-environment via LLM_BACKEND:
 *   - unset / "anthropic" → Anthropic (production default; Vercel uses this)
 *   - "ollama"            → OpenAI SDK pointed at a local Ollama /v1 endpoint
 *                           (batch + eval runs on the VPS/desktop, free inference)
 *
 * Returns normalized text so callers' regex + JSON.parse stay identical
 * regardless of backend. The factory owns model selection, not the call sites.
 */

import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";

export type LlmMessage = { role: "user" | "assistant"; content: string };

export interface LlmCompleteOptions {
  messages: LlmMessage[];
  maxTokens: number;
  /** Request structured JSON output. Applied on the Ollama path via
   *  response_format; ignored on Anthropic (prompts already instruct JSON). */
  json?: boolean;
  /** System blocks rendered before the messages. Blocks with `cache: true` get
   *  an Anthropic `cache_control: ephemeral` marker — put the stable prefix
   *  (fixed instruction + once-projected patient facts) here so repeated batches
   *  read it from cache (~0.1× input cost). */
  system?: { text: string; cache?: boolean }[];
  /** Per-call model override (e.g. claude-haiku-4-5 for the cheap verdict pass). */
  model?: string;
}

/** Token usage returned by the provider — drives real $ cost accounting. */
export interface LlmUsage {
  input_tokens: number;
  output_tokens: number;
  cache_read_input_tokens: number;
  cache_creation_input_tokens: number;
}

export const ZERO_USAGE: LlmUsage = {
  input_tokens: 0,
  output_tokens: 0,
  cache_read_input_tokens: 0,
  cache_creation_input_tokens: 0,
};

let _anthropic: Anthropic | null = null;
let _ollama: OpenAI | null = null;

function ollamaClient(): OpenAI {
  if (!_ollama) {
    _ollama = new OpenAI({
      baseURL: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434/v1",
      apiKey: "ollama", // required by the SDK, ignored by Ollama
      // 14B model can cold-load into VRAM on first call after idle (10–30s).
      timeout: Number(process.env.OLLAMA_TIMEOUT_MS ?? 120_000),
    });
  }
  return _ollama;
}

function anthropicClient(): Anthropic {
  if (!_anthropic) _anthropic = new Anthropic();
  return _anthropic;
}

/**
 * Like `llmComplete` but also returns provider token usage (input/output +
 * prompt-cache read/write). Anthropic surfaces all four fields; the Ollama path
 * has no cache accounting so it returns zeroed usage (the $ cost experiment is
 * Anthropic-only — an Ollama run reports $0).
 */
export async function llmCompleteWithUsage(
  opts: LlmCompleteOptions
): Promise<{ text: string; usage: LlmUsage }> {
  const backend = process.env.LLM_BACKEND ?? "anthropic";

  if (backend === "ollama") {
    const sys = opts.system?.length
      ? [{ role: "system" as const, content: opts.system.map((s) => s.text).join("\n\n") }]
      : [];
    const res = await ollamaClient().chat.completions.create({
      model: opts.model ?? process.env.OLLAMA_MODEL ?? "qwen2.5:14b",
      max_tokens: opts.maxTokens,
      messages: [...sys, ...opts.messages],
      ...(opts.json ? { response_format: { type: "json_object" } } : {}),
    });
    return { text: res.choices[0]?.message?.content ?? "", usage: { ...ZERO_USAGE } };
  }

  // Default: Anthropic. System blocks support prompt caching via cache_control.
  const system = opts.system?.map((s) => ({
    type: "text" as const,
    text: s.text,
    ...(s.cache ? { cache_control: { type: "ephemeral" as const } } : {}),
  }));
  const msg = await anthropicClient().messages.create({
    model: opts.model ?? process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6",
    max_tokens: opts.maxTokens,
    ...(system && system.length ? { system } : {}),
    messages: opts.messages,
  });
  const text = msg.content[0]?.type === "text" ? msg.content[0].text : "";
  const u = msg.usage;
  const usage: LlmUsage = {
    input_tokens: u?.input_tokens ?? 0,
    output_tokens: u?.output_tokens ?? 0,
    cache_read_input_tokens: u?.cache_read_input_tokens ?? 0,
    cache_creation_input_tokens: u?.cache_creation_input_tokens ?? 0,
  };
  return { text, usage };
}

export async function llmComplete(opts: LlmCompleteOptions): Promise<string> {
  const { text } = await llmCompleteWithUsage(opts);
  return text;
}
