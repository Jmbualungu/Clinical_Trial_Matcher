/**
 * Layered matcher — pilot orchestrator (spec §3 steps 1–9, §10 metrics).
 *
 * Pure function over already-normalized trials (no DB, no I/O) so it is unit
 * testable. The pilot SCRIPT handles loading from Supabase + writing reports.
 *
 * Offline-first: every structural metric (dedup compression, batch count,
 * deterministic coverage, token estimate) is computed with NO live LLM. Pass
 * `opts.llm = true` to additionally fill verdicts via one batched call per batch.
 */

import type { CTMLDocument } from "@/lib/schema/ctml";
import type {
  CanonicalCriterion,
  CanonicalVerdict,
  DeterministicMatchResult,
  LayeredMatchResult,
  PatientFacts,
  TrialNormalized,
} from "./types";
import { extractBinaryCriteria } from "./extractors";
import { evaluateDeterministicCriteria } from "./deterministic";
import {
  buildCanonicalSet,
  projectPatientFacts,
  patientFactsHash,
  VerdictCache,
  type CanonicalSet,
} from "./dedup";
import { estimateCost, sumUsage } from "@/lib/llm/pricing";
import { ZERO_USAGE, type LlmUsage } from "@/lib/llm/client";
import {
  batchCanonicals,
  prepareLlmBatchReviewInput,
  estimateTokens,
  runBatchReview,
  runBatchesParallel,
} from "./llm-batch";
import { assembleMatchResult, rankSurvivors, type FannedVerdict } from "./rank";
import { retrievalRelevance } from "./condition-synonyms";

export interface TrialInput {
  trial: TrialNormalized;
  ctml: CTMLDocument | null;
}

export interface PilotStats {
  total_trials: number;
  trials_removed_by_hard_filters: number;
  pct_trials_removed: number;
  trials_retained: number;

  criteria_extracted_total: number;
  criteria_classified_without_llm: number;
  pct_criteria_without_llm: number;

  criteria_routed_to_llm_before_dedup: number;
  canonical_criteria_after_dedup: number;
  dedup_compression_ratio: number; // 1 - after/before
  pct_criteria_to_llm_after_dedup: number;

  llm_batches: number;

  est_layered_input_tokens_total: number;
  est_full_context_tokens_total: number;
  est_layered_tokens_per_trial: number;
  est_full_context_tokens_per_trial: number;
  est_token_reduction_pct: number;

  verdict_cache_hits: number;
  verdict_cache_misses: number;

  /** Real provider token usage for the verdict pass (zero when llm:false). */
  llm_usage: LlmUsage;
  /** Real $ cost of the verdict pass via lib/llm/pricing (zero when llm:false). */
  llm_cost_usd: number;

  hard_excluded_nct_ids: string[];
  explainability_ok: boolean; // every hard exclusion carries a source text
}

export interface PilotRunResult {
  results: LayeredMatchResult[]; // ranked survivors
  removed: { nct_id: string; reasons: string[] }[];
  stats: PilotStats;
  deterministic: DeterministicMatchResult[];
  /** Deduped canonical set for the current facts — drives the adaptive prioritizer. */
  canonicalSet: CanonicalSet;
}

export interface PilotOptions {
  llm?: boolean;
  verdictCache?: VerdictCache;
  tokenBudget?: number;
  /** Only run the LLM pass on the top-K deterministically-ranked survivors. */
  llmTopK?: number;
  /** Per-call model override for the verdict pass (e.g. claude-haiku-4-5). */
  model?: string;
  /** Max concurrent LLM batches (default 5). */
  concurrency?: number;
}

/** Fan canonical verdicts back to every (nct_id, criterion_id) they cover. */
function fanVerdicts(
  edges: { canonical_id: string; nct_id: string; trial_criterion_id: string }[],
  verdicts: Map<string, CanonicalVerdict>
): Map<string, Map<string, FannedVerdict>> {
  const byTrial = new Map<string, Map<string, FannedVerdict>>();
  for (const e of edges) {
    const v = verdicts.get(e.canonical_id);
    if (!v) continue;
    if (!byTrial.has(e.nct_id)) byTrial.set(e.nct_id, new Map());
    byTrial.get(e.nct_id)!.set(e.trial_criterion_id, {
      status: v.status,
      explanation: v.explanation,
      missing_information: v.missing_information,
      confidence: v.confidence,
      needs_review: v.needs_review ?? false,
    });
  }
  return byTrial;
}

export async function runLayeredPilot(
  trials: TrialInput[],
  patientFacts: PatientFacts,
  opts: PilotOptions = {}
): Promise<PilotRunResult> {
  const verdictCache = opts.verdictCache ?? new VerdictCache();

  // ---- Steps 1–4: extract + deterministic eval per trial ----
  const det: DeterministicMatchResult[] = [];
  const criteriaByTrial = new Map<string, ReturnType<typeof extractBinaryCriteria>>();
  let criteria_extracted_total = 0;
  let criteria_classified_without_llm = 0;

  for (const { trial, ctml } of trials) {
    const criteria = extractBinaryCriteria(trial, ctml);
    criteriaByTrial.set(trial.nct_id, criteria);
    criteria_extracted_total += criteria.length;
    const d = evaluateDeterministicCriteria(trial.nct_id, criteria, patientFacts);
    // Deterministically resolved = met + unknown (which excludes requires_llm).
    criteria_classified_without_llm +=
      d.met_criteria.length +
      d.hard_exclusions.length +
      (d.unknown_criteria.length - d.llm_required_criteria.length >= 0
        ? d.unknown_criteria.length - d.llm_required_criteria.length
        : 0);
    det.push(d);
  }

  const survivors = det.filter((d) => d.hard_exclusions.length === 0);
  const removedDet = det.filter((d) => d.hard_exclusions.length > 0);
  const trialByNct = new Map(trials.map((t) => [t.trial.nct_id, t.trial]));

  // Optionally focus LLM spend on only the top-K survivors we'd actually surface
  // (ranked deterministically by condition relevance, then pre-LLM score). The
  // rest still appear in results, just without LLM verdicts.
  let llmSurvivors = survivors;
  if (opts.llmTopK && opts.llmTopK < survivors.length) {
    llmSurvivors = [...survivors]
      .map((d) => ({
        d,
        rel: retrievalRelevance(patientFacts.conditions, trialByNct.get(d.nct_id)?.conditions ?? [], trialByNct.get(d.nct_id)?.title ?? ""),
      }))
      .sort((a, b) => b.rel - a.rel || b.d.pre_llm_score - a.d.pre_llm_score)
      .slice(0, opts.llmTopK)
      .map((x) => x.d);
  }

  // ---- Step 5: dedup unresolved criteria → canonical set ----
  const items = llmSurvivors.flatMap((d) =>
    d.llm_required_criteria.map((c) => ({ nct_id: d.nct_id, criterion: c }))
  );
  const canonicalSet = buildCanonicalSet(items);

  // ---- Steps 6–7: project facts + batch (+ optional live LLM) ----
  const projectedAll = projectPatientFacts(canonicalSet.canonicals, patientFacts);
  const factsHash = patientFactsHash(projectedAll);
  const batches = batchCanonicals(projectedAll, canonicalSet.canonicals, opts.tokenBudget);

  const verdicts = new Map<string, CanonicalVerdict>();
  let est_layered_input_tokens_total = 0;

  // Verdict reuse (§6.4): pull cached verdicts; only batch the cache-misses.
  // Facts are projected ONCE over all canonicals so the system prefix is
  // identical across a patient's batches (prompt-cacheable).
  const uncachedBatches: typeof batches = [];
  for (const batch of batches) {
    const uncached: CanonicalCriterion[] = [];
    for (const c of batch) {
      const cached = verdictCache.get(c.canonical_id, factsHash);
      if (cached) verdicts.set(c.canonical_id, cached);
      else uncached.push(c);
    }
    if (uncached.length > 0) {
      uncachedBatches.push(uncached);
      est_layered_input_tokens_total += estimateTokens(JSON.stringify(prepareLlmBatchReviewInput(projectedAll, uncached)));
    }
  }

  let llm_usage: LlmUsage = { ...ZERO_USAGE };
  if (opts.llm && uncachedBatches.length > 0) {
    // Independent batches → dispatch with bounded concurrency.
    const outs = await runBatchesParallel(
      uncachedBatches,
      (uncached) => runBatchReview(prepareLlmBatchReviewInput(projectedAll, uncached), opts.model),
      opts.concurrency ?? 5
    );
    llm_usage = sumUsage(outs.map((o) => o.usage));
    for (const { output, reviewIds } of outs) {
      const reviewSet = new Set(reviewIds);
      for (const v of output.verdicts) {
        const verdict: CanonicalVerdict = {
          canonical_id: v.canonical_id,
          patient_facts_hash: factsHash,
          status: v.status,
          explanation: v.explanation,
          missing_information: v.missing_information ?? [],
          confidence: v.confidence ?? 0,
          needs_review: reviewSet.has(v.canonical_id), // per-criterion, not whole batch
        };
        verdicts.set(v.canonical_id, verdict);
        verdictCache.set(v.canonical_id, factsHash, verdict);
      }
    }
  }

  // ---- Step 8: fan verdicts back to all sharing trials ----
  const fanned = fanVerdicts(canonicalSet.edges, verdicts);

  // ---- Step 9: assemble + rank survivors ----
  const results: LayeredMatchResult[] = survivors.map((d) => {
    const trial = trialByNct.get(d.nct_id)!;
    const trialVerdicts = fanned.get(d.nct_id) ?? new Map<string, FannedVerdict>();
    return assembleMatchResult(trial, d, trialVerdicts, patientFacts);
  });
  const ranked = rankSurvivors(results);

  // ---- Metrics (spec §10.1) ----
  const total_trials = trials.length;
  const trials_removed = removedDet.length;
  const trials_retained = survivors.length;

  // Full-context baseline: v0.1 would send full eligibility text + facts per
  // surviving trial. Estimate, clearly labeled.
  const factsJson = JSON.stringify(patientFacts);
  let est_full_context_tokens_total = 0;
  for (const d of survivors) {
    const trial = trialByNct.get(d.nct_id)!;
    est_full_context_tokens_total += estimateTokens(trial.eligibility_text_raw + factsJson);
  }

  const before = canonicalSet.totalBeforeDedup;
  const after = canonicalSet.canonicals.length;

  const explainability_ok = removedDet.every((d) =>
    d.hard_exclusions.every((h) => Boolean(h.reason))
  );

  const stats: PilotStats = {
    total_trials,
    trials_removed_by_hard_filters: trials_removed,
    pct_trials_removed: total_trials ? trials_removed / total_trials : 0,
    trials_retained,

    criteria_extracted_total,
    criteria_classified_without_llm,
    pct_criteria_without_llm: criteria_extracted_total
      ? criteria_classified_without_llm / criteria_extracted_total
      : 0,

    criteria_routed_to_llm_before_dedup: before,
    canonical_criteria_after_dedup: after,
    dedup_compression_ratio: before ? 1 - after / before : 0,
    pct_criteria_to_llm_after_dedup: criteria_extracted_total
      ? after / criteria_extracted_total
      : 0,

    llm_batches: batches.length,

    est_layered_input_tokens_total,
    est_full_context_tokens_total,
    est_layered_tokens_per_trial: trials_retained
      ? Math.round(est_layered_input_tokens_total / trials_retained)
      : 0,
    est_full_context_tokens_per_trial: trials_retained
      ? Math.round(est_full_context_tokens_total / trials_retained)
      : 0,
    est_token_reduction_pct: est_full_context_tokens_total
      ? 1 - est_layered_input_tokens_total / est_full_context_tokens_total
      : 0,

    verdict_cache_hits: verdictCache.hits,
    verdict_cache_misses: verdictCache.misses,

    llm_usage,
    llm_cost_usd: estimateCost(llm_usage, opts.model ?? "claude-sonnet-4-6"),

    hard_excluded_nct_ids: removedDet.map((d) => d.nct_id),
    explainability_ok,
  };

  const removed = removedDet.map((d) => ({
    nct_id: d.nct_id,
    reasons: d.hard_exclusions.map((h) => `${h.criterion_id}: ${h.reason ?? ""}`),
  }));

  return { results: ranked, removed, stats, deterministic: det, canonicalSet };
}
