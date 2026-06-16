/**
 * Layered matcher — candidate retrieval (spec §3 "retrieve broad candidate trials").
 *
 * Narrows the corpus BEFORE the deterministic layer so the pipeline scales:
 * filter by recruiting status, age window, sex, and condition relevance. This is
 * the cheap recall-protecting pre-filter — it keeps anything plausibly relevant
 * and only drops clear non-candidates.
 *
 *   - `isCandidate` — pure predicate over a normalized trial (demo / in-memory).
 *   - `candidateQuery` — the equivalent Supabase query over public.trials (live).
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import type { PatientFacts, TrialNormalized } from "./types";
import { retrievalRelevance, conceptOf } from "./condition-synonyms";

const RECRUITING = /recruit/i;

/** Recall-first candidate test. Unknown trial data never excludes. */
export function isCandidate(trial: TrialNormalized, facts: PatientFacts): boolean {
  // Recruiting status (keep when unknown).
  if (trial.status && !RECRUITING.test(trial.status)) return false;

  // Age window — only exclude on a clear out-of-range; nulls pass.
  if (facts.age != null) {
    if (trial.min_age != null && facts.age < trial.min_age) return false;
    if (trial.max_age != null && facts.age > trial.max_age) return false;
  }

  // Sex — exclude only on a clear incompatibility.
  if (facts.sex && trial.sex !== "all" && trial.sex !== facts.sex) return false;

  // Condition — keep when relevant (now also via the trial TITLE) OR when we
  // can't resolve either side (recall-first: unresolved is not a reason to drop).
  const rel = retrievalRelevance(facts.conditions, trial.conditions, trial.title);
  if (rel === 0) {
    // rel 0 means no overlap among RESOLVED concepts and no title signal. Drop
    // only on a confident mismatch (both sides resolve, differ).
    const pResolved = facts.conditions.some((c) => conceptOf(c));
    const tResolved = trial.conditions.some((c) => conceptOf(c));
    if (pResolved && tResolved) return false;
  }
  return true;
}

/** Expand the patient's conditions to surface search terms via the synonym map. */
function conditionSearchTerms(conditions: string[]): string[] {
  const terms = new Set<string>();
  for (const c of conditions) {
    const t = c.trim();
    if (t) terms.add(t);
    // significant tokens (so "non-small cell lung cancer" also matches "lung")
    for (const w of t.toLowerCase().split(/[^a-z0-9]+/)) {
      if (w.length > 3 && !["cancer", "disease", "with", "type"].includes(w)) terms.add(w);
    }
  }
  return [...terms].slice(0, 12);
}

const APP_TRIAL_COLUMNS =
  "nct_id, title, brief_title, status, condition, phase, age_min, age_max, gender, " +
  "inclusion_criteria, exclusion_criteria, eligibility_criteria, criteria_text, " +
  "location_city, location_state, location_country, location_lat, location_lng";

/**
 * Live candidate query over public.trials. Narrows by recruiting status, age
 * window, sex, and a condition ILIKE over the patient's condition + synonym
 * tokens. Recall-first: filters are null-tolerant (a trial with no age bound is
 * kept). Returns raw app-trial rows for normalizeAppTrial.
 */
export async function candidateQuery(
  supabase: SupabaseClient,
  facts: PatientFacts,
  limit = 500
): Promise<Record<string, unknown>[]> {
  let q = supabase.from("trials").select(APP_TRIAL_COLUMNS).not("nct_id", "is", null).limit(limit);

  q = q.ilike("status", "%recruit%");

  if (facts.age != null) {
    // Keep trials whose bound is null OR within range.
    q = q.or(`age_min.is.null,age_min.lte.${facts.age}`);
    q = q.or(`age_max.is.null,age_max.gte.${facts.age}`);
  }
  if (facts.sex) {
    q = q.or(`gender.is.null,gender.ilike.all,gender.ilike.${facts.sex}`);
  }

  const terms = conditionSearchTerms(facts.conditions);
  if (terms.length > 0) {
    // Recall-first: match the term against condition AND the title fields, so a
    // trial whose condition column is generic but whose title names the disease
    // is still retrieved (the in-memory retrievalRelevance then re-ranks it).
    const ors = terms
      .flatMap((t) => {
        const e = t.replace(/[%,()]/g, "");
        return [`condition.ilike.%${e}%`, `title.ilike.%${e}%`, `brief_title.ilike.%${e}%`];
      })
      .join(",");
    q = q.or(ors);
  }

  const { data, error } = await q;
  if (error) throw new Error(`candidate query: ${error.message}`);
  return (data ?? []) as unknown as Record<string, unknown>[];
}
