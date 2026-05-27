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
}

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

export async function llmComplete(opts: LlmCompleteOptions): Promise<string> {
  const backend = process.env.LLM_BACKEND ?? "anthropic";

  if (backend === "ollama") {
    const res = await ollamaClient().chat.completions.create({
      model: process.env.OLLAMA_MODEL ?? "qwen2.5:14b",
      max_tokens: opts.maxTokens,
      messages: opts.messages,
      ...(opts.json ? { response_format: { type: "json_object" } } : {}),
    });
    return res.choices[0]?.message?.content ?? "";
  }

  // Default: Anthropic. Kept byte-for-byte equivalent to the prior call sites.
  const msg = await anthropicClient().messages.create({
    model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6",
    max_tokens: opts.maxTokens,
    messages: opts.messages,
  });
  return msg.content[0]?.type === "text" ? msg.content[0].text : "";
}
