/**
 * Per-match LLM budget (hard cost ceiling).
 *
 * `llmTopK` already bounds how many TRIALS get reviewed; this bounds the total
 * CANONICAL CRITERIA actually sent to the LLM, so a pathological patient (many
 * complex trials) can never blow the cost. Canonicals over the cap degrade to
 * deterministic "needs more information" — NEVER to a silent exclusion (the
 * recall-first invariant holds regardless of budget).
 */

import type { CanonicalCriterion, CanonicalCriterionEdge } from "./types";
import { estimateCost } from "@/lib/llm/pricing";

/** Default hard cap on canonicals sent to the LLM per match. Generous enough that
 *  normal matches (≈90 canonicals) never hit it; it only catches runaways. */
export const DEFAULT_MAX_LLM_CANONICALS = 200;

/** Rough marginal usage per extra canonical (shared facts amortize across a
 *  batch). Used ONLY to convert a $/match ceiling into a canonical cap — the
 *  canonical count is what's actually enforced, so output-token variance can't
 *  break the guarantee. */
const EST_USAGE_PER_CANONICAL = {
  input_tokens: 200,
  output_tokens: 70,
  cache_read_input_tokens: 0,
  cache_creation_input_tokens: 0,
};

/** Convert a $/match ceiling into a canonical cap for the given model. */
export function maxCanonicalsForCost(maxCostUsd: number, model: string): number {
  const perCanonical = estimateCost(EST_USAGE_PER_CANONICAL, model);
  return perCanonical > 0 ? Math.floor(maxCostUsd / perCanonical) : Infinity;
}

/** Resolve the effective canonical cap from optional canonical + cost ceilings. */
export function effectiveCanonicalCap(
  opts: { maxLlmCanonicals?: number; maxCostUsd?: number },
  model: string
): number {
  const byCount = opts.maxLlmCanonicals ?? DEFAULT_MAX_LLM_CANONICALS;
  const byCost = opts.maxCostUsd != null ? maxCanonicalsForCost(opts.maxCostUsd, model) : Infinity;
  return Math.max(0, Math.min(byCount, byCost));
}

export interface BudgetSelection {
  kept: CanonicalCriterion[];
  dropped: number;
  capped: boolean;
}

/**
 * Keep at most `max` canonicals, prioritizing those that gate the most surviving
 * trials (then hard-filter-capable, then exclusion polarity — the highest-signal
 * criteria). Returns the kept set plus how many were dropped.
 */
export function selectCanonicalsWithinBudget(
  canonicals: CanonicalCriterion[],
  edges: CanonicalCriterionEdge[],
  max: number
): BudgetSelection {
  if (canonicals.length <= max) return { kept: canonicals, dropped: 0, capped: false };

  const trialCount = new Map<string, number>();
  for (const e of edges) trialCount.set(e.canonical_id, (trialCount.get(e.canonical_id) ?? 0) + 1);

  const ranked = [...canonicals].sort((a, b) => {
    const ta = trialCount.get(a.canonical_id) ?? 0;
    const tb = trialCount.get(b.canonical_id) ?? 0;
    if (tb !== ta) return tb - ta;
    if (a.hard_filter_allowed !== b.hard_filter_allowed) return a.hard_filter_allowed ? -1 : 1;
    const ea = a.inclusion_or_exclusion === "exclusion" ? 1 : 0;
    const eb = b.inclusion_or_exclusion === "exclusion" ? 1 : 0;
    return eb - ea;
  });

  return { kept: ranked.slice(0, max), dropped: canonicals.length - max, capped: true };
}
