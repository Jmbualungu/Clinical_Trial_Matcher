/**
 * Layered matcher — batched LLM boundary (spec §7).
 *
 * ONE call per token-bounded batch, NOT per trial. Patient facts appear once;
 * criteria are a flat list keyed by canonical_id. The pilot can run fully
 * offline: prepare/batch/estimate need no LLM; only `runBatchReview` does.
 */

import { llmCompleteWithUsage, ZERO_USAGE, type LlmUsage } from "@/lib/llm/client";
import type {
  CanonicalCriterion,
  LlmBatchReviewInput,
  LlmBatchReviewOutput,
  LlmCriterionStatus,
  ProjectedPatientFacts,
} from "./types";

/** Rough token estimate (chars / 4) — labeled as an estimate everywhere. */
export function estimateTokens(s: string): number {
  return Math.ceil((s?.length ?? 0) / 4);
}

/** Default per-batch input token budget (facts + criteria). */
export const DEFAULT_BATCH_TOKEN_BUDGET = 6000;

/** Max criteria per batch — keeps batches small enough that the model reliably
 *  returns a verdict for every criterion (no omissions → no spurious review). */
export const DEFAULT_MAX_PER_BATCH = 15;

/** Fixed system instruction (spec §7). */
export const BATCH_SYSTEM_INSTRUCTION =
  `You evaluate clinical-trial eligibility criteria against a structured patient ` +
  `profile. Evaluate each criterion INDEPENDENTLY — never let one criterion's ` +
  `reasoning affect another. For each criterion return one of: met, not_met, ` +
  `possibly_met, unknown_patient_data. When patient data is insufficient, return ` +
  `unknown_patient_data and list the missing information. Never state the patient ` +
  `"qualifies" or "is eligible." Return JSON only, matching the schema, no prose ` +
  `outside it.`;

function whyLlmNeeded(type: string): string {
  switch (type) {
    case "prior_treatment":
      return "Prior-treatment history requires clinical interpretation.";
    case "biomarker":
      return "Biomarker/molecular criterion requires interpretation.";
    case "stage":
      return "Disease stage requires clinical interpretation.";
    case "lab_threshold":
      return "Non-standard lab wording could not be parsed deterministically.";
    default:
      return "Free-text criterion not resolvable by deterministic rules.";
  }
}

/** Build the batch input: facts ONCE + a flat keyed criteria list (spec §7). */
export function prepareLlmBatchReviewInput(
  projectedFacts: ProjectedPatientFacts,
  canonicalCriteria: CanonicalCriterion[]
): LlmBatchReviewInput {
  return {
    patient_facts: projectedFacts,
    canonical_criteria: canonicalCriteria.map((c) => ({
      canonical_id: c.canonical_id,
      criterion_type: String(c.criterion_type),
      text: c.normalized_text || c.raw_exemplar_text,
      why_llm_needed: whyLlmNeeded(String(c.criterion_type)),
    })),
  };
}

/**
 * Split canonical criteria into token-bounded batches (spec §7 batching rule).
 * Targets a small number of calls for the whole run, not one per trial.
 */
export function batchCanonicals(
  projectedFacts: ProjectedPatientFacts,
  canonicalCriteria: CanonicalCriterion[],
  tokenBudget = DEFAULT_BATCH_TOKEN_BUDGET,
  maxPerBatch = DEFAULT_MAX_PER_BATCH
): CanonicalCriterion[][] {
  const factsTokens = estimateTokens(JSON.stringify(projectedFacts));
  const batches: CanonicalCriterion[][] = [];
  let current: CanonicalCriterion[] = [];
  let running = factsTokens;

  for (const c of canonicalCriteria) {
    const t = estimateTokens(c.normalized_text || c.raw_exemplar_text) + 40; // +keys
    // Flush on EITHER the criterion-count cap or the token budget.
    if (current.length > 0 && (current.length >= maxPerBatch || running + t > tokenBudget)) {
      batches.push(current);
      current = [];
      running = factsTokens;
    }
    current.push(c);
    running += t;
  }
  if (current.length > 0) batches.push(current);
  return batches;
}

function stripCodeFences(text: string): string {
  return text
    .replace(/^\s*```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/i, "")
    .trim();
}

/**
 * Parse + validate an LLM batch response. Returns `reviewIds` = ONLY the criteria
 * the model omitted or that failed to parse (so review is per-criterion, not
 * applied to the whole batch). A bad parse never silently drops criteria (§7).
 */
export function parseLlmBatchOutput(
  text: string,
  expectedIds: string[]
): { output: LlmBatchReviewOutput; reviewIds: string[] } {
  const fallback = (): { output: LlmBatchReviewOutput; reviewIds: string[] } => ({
    output: {
      verdicts: expectedIds.map((id) => ({
        canonical_id: id,
        status: "unknown_patient_data" as LlmCriterionStatus,
        explanation: "Could not parse model output; flagged for review.",
        missing_information: [],
        confidence: 0,
      })),
    },
    reviewIds: [...expectedIds], // total failure → every id needs review
  });

  try {
    const cleaned = stripCodeFences(text);
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return fallback();
    const parsed = JSON.parse(jsonMatch[0]) as LlmBatchReviewOutput;
    if (!parsed || !Array.isArray(parsed.verdicts)) return fallback();

    // Fill any missing expected ids with unknown_patient_data — only THOSE
    // omitted ids need review, not the ones the model returned.
    const seen = new Set(parsed.verdicts.map((v) => v.canonical_id));
    const reviewIds = expectedIds.filter((id) => !seen.has(id));
    for (const id of reviewIds) {
      parsed.verdicts.push({
        canonical_id: id,
        status: "unknown_patient_data",
        explanation: "Omitted by model; flagged for review.",
        missing_information: [],
        confidence: 0,
      });
    }
    return { output: parsed, reviewIds };
  } catch {
    return fallback();
  }
}

const SCHEMA_STR =
  `{"verdicts":[{"canonical_id":"...","status":"met|not_met|possibly_met|unknown_patient_data","explanation":"...","missing_information":["..."],"confidence":0.0}]}`;

/**
 * Run ONE batched review call (opt-in; requires a live LLM backend). The fixed
 * instruction + patient facts go in cacheable `system` blocks; only the criteria
 * vary per batch in the user message — so across a patient's batches the prefix
 * is read from cache. `model` lets the caller pick Haiku for the verdict pass.
 */
export async function runBatchReview(
  input: LlmBatchReviewInput,
  model?: string
): Promise<{ output: LlmBatchReviewOutput; reviewIds: string[]; usage: LlmUsage }> {
  const expectedIds = input.canonical_criteria.map((c) => c.canonical_id);
  try {
    const { text, usage } = await llmCompleteWithUsage({
      system: [
        { text: `${BATCH_SYSTEM_INSTRUCTION}\n\nSchema:\n${SCHEMA_STR}`, cache: true },
        { text: `Patient facts (apply to EVERY criterion independently):\n${JSON.stringify(input.patient_facts)}`, cache: true },
      ],
      messages: [{ role: "user", content: `Criteria:\n${JSON.stringify(input.canonical_criteria)}` }],
      maxTokens: 4096,
      json: true,
      model,
    });
    return { ...parseLlmBatchOutput(text, expectedIds), usage };
  } catch {
    // → fallback unknown + needs_review; no tokens billed.
    return { ...parseLlmBatchOutput("", expectedIds), usage: { ...ZERO_USAGE } };
  }
}

/**
 * Run async workers with a bounded concurrency (capped Promise pool). The batches
 * are independent, so dispatching ~5 at once collapses the sequential LLM phase
 * without changing cost. Preserves input order in the results.
 */
export async function runBatchesParallel<T, R>(
  items: T[],
  worker: (item: T, index: number) => Promise<R>,
  concurrency = 5
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function run(): Promise<void> {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => run()));
  return results;
}
