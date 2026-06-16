/**
 * Layered matcher — live, DB-backed matching with the persistent verdict cache
 * (spec §4 "cost-effective version"). This is the production path:
 *
 *   candidates → normalize → extract → deterministic filter → dedup →
 *   LOOKUP canonical_criteria_verdict → batch ONLY cache-misses → CACHE results →
 *   fan verdicts → rank.
 *
 * Verdicts are keyed `(canonical_id, patient_facts_hash)`, so a repeat patient
 * profile is nearly free and a new patient only pays for cache-miss canonicals.
 * Reuses the same pure logic as the pilot — only the verdict source/sink differs.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import type { CanonicalVerdict, LayeredMatchResult, PatientFacts } from "./types";
import { candidateQuery } from "./candidates";
import { normalizeAppTrial, type AppTrialRow } from "./normalize";
import { extractBinaryCriteria } from "./extractors";
import { evaluateDeterministicCriteria } from "./deterministic";
import { buildCanonicalSet, projectPatientFacts, patientFactsHash } from "./dedup";
import {
  persistCanonicalBatch,
  lookupCachedVerdicts,
  cacheVerdicts,
  resolveCanonicalIdsByHash,
} from "./persistence";
import {
  batchCanonicals,
  prepareLlmBatchReviewInput,
  runBatchReview,
  runBatchesParallel,
} from "./llm-batch";
import { assembleMatchResult, rankSurvivors, type FannedVerdict } from "./rank";
import { retrievalRelevance } from "./condition-synonyms";
import { type LlmUsage, ZERO_USAGE } from "@/lib/llm/client";
import { estimateCost, sumUsage } from "@/lib/llm/pricing";
import { buildSuggestedQuestions } from "./questions";
import type { SecondaryQuestion } from "./question-bank";
import { effectiveCanonicalCap, selectCanonicalsWithinBudget } from "./budget";

const DEFAULT_MODEL = "claude-sonnet-4-6";

export interface LiveMatchOptions {
  llm?: boolean;
  model?: string; // e.g. "claude-haiku-4-5"
  concurrency?: number;
  candidateLimit?: number;
  /** Cap the number of survivors whose unresolved criteria are sent to the LLM
   *  (ranked by condition relevance, then pre-LLM score). Bounds cost/latency;
   *  trials beyond the cap still appear with deterministic-only verdicts. */
  llmTopK?: number;
  /** Max secondary-form questions to suggest (the pre-LLM gate). Default 5. */
  maxQuestions?: number;
  /** Hard cap on canonical criteria sent to the LLM per match (default 200).
   *  Over-cap criteria degrade to deterministic "needs more info". */
  maxLlmCanonicals?: number;
  /** Optional $/match ceiling — converted to a canonical cap for the model. */
  maxCostUsd?: number;
}

const DEFAULT_LLM_TOP_K = 25;

export interface LiveMatchStats {
  candidates: number;
  survivors: number;
  excluded: number;
  canonical_criteria: number;
  cache_hits: number;
  cache_misses: number;
  llm_batches: number;
  /** Provider token usage for this match's LLM verdict pass (zeroed when no LLM
   *  ran or every canonical was cache-hit). */
  llm_usage: LlmUsage;
  /** Estimated USD for this match (cache reads/writes priced per pricing.ts). 0
   *  for deterministic-only or fully cache-hit runs. */
  cost_usd: number;
  /** Model used for the verdict pass (drives the cost estimate). */
  model: string;
  /** Per-match LLM budget enforcement. `capped` = the canonical cap bound this
   *  match; `dropped` canonicals degraded to deterministic "needs more info". */
  budget: { max_canonicals: number; capped: boolean; dropped: number };
}

export interface LiveMatchResult {
  results: LayeredMatchResult[];
  removed: { nct_id: string; reasons: string[] }[];
  stats: LiveMatchStats;
  /** Highest-value missing-fact questions to ask this patient before spending on
   *  LLM review (the pre-LLM gate). Empty when nothing material is unresolved. */
  suggested_questions: SecondaryQuestion[];
}

export async function runLiveMatch(
  supabase: SupabaseClient,
  facts: PatientFacts,
  opts: LiveMatchOptions = {}
): Promise<LiveMatchResult> {
  // 1. Candidate retrieval (recall-first SQL narrowing).
  const rows = await candidateQuery(supabase, facts, opts.candidateLimit ?? 500);
  const trials = rows.map((r) => normalizeAppTrial(r as unknown as AppTrialRow));

  // 2. Extract + deterministic eval → survivors.
  const det = trials.map((t) => evaluateDeterministicCriteria(t.nct_id, extractBinaryCriteria(t, null), facts));
  const survivors = det.filter((d) => d.hard_exclusions.length === 0);
  const removedDet = det.filter((d) => d.hard_exclusions.length > 0);
  const trialByNct = new Map(trials.map((t) => [t.nct_id, t]));

  // 3. Pick which survivors get LLM review. Deterministic-only runs (no `llm`)
  //    do zero canonical DB I/O. With `llm`, focus spend on the top-K survivors
  //    we'd actually surface (condition relevance, then pre-LLM score) — the
  //    rest still appear in results with deterministic-only verdicts. This caps
  //    a cold-cache match from fanning every survivor's criteria through the LLM.
  const topK = opts.llmTopK ?? DEFAULT_LLM_TOP_K;
  let llmSurvivors: typeof survivors = [];
  if (opts.llm) {
    llmSurvivors =
      topK < survivors.length
        ? [...survivors]
            .map((d) => ({ d, rel: retrievalRelevance(facts.conditions, trialByNct.get(d.nct_id)?.conditions ?? [], trialByNct.get(d.nct_id)?.title ?? "") }))
            .sort((a, b) => b.rel - a.rel || b.d.pre_llm_score - a.d.pre_llm_score)
            .slice(0, topK)
            .map((x) => x.d)
        : survivors;
  }

  // Dedup the unresolved criteria of the LLM cohort → canonical set (empty when
  // deterministic-only, which short-circuits all canonical persistence below).
  const items = llmSurvivors.flatMap((d) => d.llm_required_criteria.map((c) => ({ nct_id: d.nct_id, criterion: c })));
  const set = buildCanonicalSet(items);
  const projectedAll = projectPatientFacts(set.canonicals, facts);
  const factsHash = patientFactsHash(projectedAll);

  // 4. Persist canonicals (idempotent) + resolve DB UUIDs by hash.
  const verdictsByHash = new Map<string, CanonicalVerdict>();
  let cacheHits = 0;
  let cacheMisses = 0;
  let llmBatches = 0;
  let llmUsage: LlmUsage = { ...ZERO_USAGE };
  const canonicalCap = effectiveCanonicalCap(opts, opts.model ?? DEFAULT_MODEL);
  let budgetCapped = false;
  let budgetDropped = 0;

  if (set.canonicals.length > 0) {
    await persistCanonicalBatch(supabase, items);
    const hashes = set.canonicals.map((c) => c.canonical_hash);
    const dbIdByHash = await resolveCanonicalIdsByHash(supabase, hashes);
    const hashByDbId = new Map<string, string>([...dbIdByHash].map(([h, id]) => [id, h]));

    // 5. Lookup cached verdicts; only batch the misses.
    const dbIds = [...dbIdByHash.values()];
    const { cached, missing } = await lookupCachedVerdicts(supabase, dbIds, factsHash);
    cacheHits = cached.size;
    cacheMisses = missing.length;
    for (const [dbId, v] of cached) {
      const h = hashByDbId.get(dbId);
      if (h) verdictsByHash.set(h, v);
    }

    if (opts.llm && missing.length > 0) {
      const missingHashes = new Set(missing.map((id) => hashByDbId.get(id)).filter(Boolean) as string[]);
      const missCanon = set.canonicals.filter((c) => missingHashes.has(c.canonical_hash));
      // Hard budget cap: review at most `canonicalCap` cache-miss canonicals,
      // keeping the highest-impact ones. The rest degrade to "needs more info".
      const sel = selectCanonicalsWithinBudget(missCanon, set.edges, canonicalCap);
      budgetCapped = sel.capped;
      budgetDropped = sel.dropped;
      const batches = batchCanonicals(projectedAll, sel.kept);
      llmBatches = batches.length;
      const outs = await runBatchesParallel(
        batches,
        (b) => runBatchReview(prepareLlmBatchReviewInput(projectedAll, b), opts.model),
        opts.concurrency ?? 5
      );
      llmUsage = sumUsage(outs.map((o) => o.usage));
      // Map synthetic canonical_id → hash for fan + cache.
      const hashBySyntheticId = new Map(set.canonicals.map((c) => [c.canonical_id, c.canonical_hash]));
      const toCache: CanonicalVerdict[] = [];
      for (const { output, reviewIds } of outs) {
        const reviewSet = new Set(reviewIds);
        for (const v of output.verdicts) {
          const h = hashBySyntheticId.get(v.canonical_id);
          const dbId = h ? dbIdByHash.get(h) : undefined;
          if (!h || !dbId) continue;
          const verdict: CanonicalVerdict = {
            canonical_id: dbId,
            patient_facts_hash: factsHash,
            status: v.status,
            explanation: v.explanation,
            missing_information: v.missing_information ?? [],
            confidence: v.confidence ?? 0,
            needs_review: reviewSet.has(v.canonical_id),
          };
          verdictsByHash.set(h, verdict);
          toCache.push(verdict);
        }
      }
      if (toCache.length > 0) await cacheVerdicts(supabase, toCache);
    }
  }

  // 6. Fan verdicts (cached + new) back to trials by hash.
  const hashBySyntheticId = new Map(set.canonicals.map((c) => [c.canonical_id, c.canonical_hash]));
  const fanned = new Map<string, Map<string, FannedVerdict>>();
  for (const e of set.edges) {
    const h = hashBySyntheticId.get(e.canonical_id);
    const v = h ? verdictsByHash.get(h) : undefined;
    if (!v) continue;
    if (!fanned.has(e.nct_id)) fanned.set(e.nct_id, new Map());
    fanned.get(e.nct_id)!.set(e.trial_criterion_id, {
      status: v.status,
      explanation: v.explanation,
      missing_information: v.missing_information,
      confidence: v.confidence,
      needs_review: v.needs_review ?? false,
    });
  }

  // 7. Assemble + rank.
  const results = rankSurvivors(
    survivors.map((d) =>
      assembleMatchResult(trialByNct.get(d.nct_id)!, d, fanned.get(d.nct_id) ?? new Map<string, FannedVerdict>(), facts)
    )
  );

  const model = opts.model ?? DEFAULT_MODEL;
  return {
    results,
    removed: removedDet.map((d) => ({ nct_id: d.nct_id, reasons: d.hard_exclusions.map((h) => `${h.criterion_id}: ${h.reason ?? ""}`) })),
    suggested_questions: buildSuggestedQuestions(survivors, facts, trialByNct, opts.maxQuestions ?? 5),
    stats: {
      candidates: trials.length,
      survivors: survivors.length,
      excluded: removedDet.length,
      canonical_criteria: set.canonicals.length,
      cache_hits: cacheHits,
      cache_misses: cacheMisses,
      llm_batches: llmBatches,
      llm_usage: llmUsage,
      cost_usd: estimateCost(llmUsage, model),
      model,
      budget: { max_canonicals: canonicalCap, capped: budgetCapped, dropped: budgetDropped },
    },
  };
}
