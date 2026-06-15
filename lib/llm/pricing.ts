/**
 * Claude API $ pricing — turns provider token usage into a real dollar cost so
 * the adaptive-vs-holistic experiment reports money, not just token estimates.
 *
 * Rates are $ per 1M tokens (cached 2026-06). Prompt-cache reads are ~0.1× the
 * base input rate; cache writes (ephemeral, 5-min TTL) are ~1.25× the base input
 * rate. Output is billed at the model's output rate regardless of caching.
 */

import type { LlmUsage } from "./client";

export interface ModelPricing {
  input: number; // $ / 1M input tokens
  output: number; // $ / 1M output tokens
}

export const PRICING: Record<string, ModelPricing> = {
  "claude-opus-4-8": { input: 5, output: 25 },
  "claude-sonnet-4-6": { input: 3, output: 15 },
  "claude-haiku-4-5": { input: 1, output: 5 },
};

export const CACHE_READ_MULTIPLIER = 0.1;
export const CACHE_WRITE_MULTIPLIER = 1.25;

const DEFAULT_MODEL = "claude-sonnet-4-6";

/**
 * Estimate USD for one call's usage. Every coefficient is non-negative, so the
 * cost is monotonic in each usage field (raising any token count never lowers
 * the price). Unknown model ids fall back to Sonnet pricing with a warning.
 */
export function estimateCost(usage: LlmUsage, model: string = DEFAULT_MODEL): number {
  let pricing = PRICING[model];
  if (!pricing) {
    console.warn(`[pricing] unknown model "${model}" — pricing as ${DEFAULT_MODEL}`);
    pricing = PRICING[DEFAULT_MODEL];
  }
  const inputUnits =
    usage.input_tokens +
    usage.cache_read_input_tokens * CACHE_READ_MULTIPLIER +
    usage.cache_creation_input_tokens * CACHE_WRITE_MULTIPLIER;
  return (inputUnits * pricing.input + usage.output_tokens * pricing.output) / 1_000_000;
}

/** Sum a list of usage records into one (for accumulating across batches/stages). */
export function sumUsage(usages: LlmUsage[]): LlmUsage {
  return usages.reduce<LlmUsage>(
    (acc, u) => ({
      input_tokens: acc.input_tokens + u.input_tokens,
      output_tokens: acc.output_tokens + u.output_tokens,
      cache_read_input_tokens: acc.cache_read_input_tokens + u.cache_read_input_tokens,
      cache_creation_input_tokens: acc.cache_creation_input_tokens + u.cache_creation_input_tokens,
    }),
    { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
  );
}
