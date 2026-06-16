/**
 * Live question-back glue (Phase 2 — pre-LLM cost gate).
 *
 * Turns the deterministic survivors into a short, high-value secondary form
 * ("ask before expensive ambiguity"), and applies the patient's answers back
 * onto PatientFacts so a re-run resolves the criteria those answers gate.
 *
 * Pure + testable: reuses the offline prioritizer (`adaptive.ts`), the curated
 * question bank (`question-bank.ts`), and the dedup/relevance primitives. No I/O.
 */

import type { DeterministicMatchResult, PatientFacts, TrialNormalized } from "./types";
import { buildCanonicalSet } from "./dedup";
import { retrievalRelevance } from "./condition-synonyms";
import { prioritizeMissingFacts } from "./adaptive";
import { generateSecondaryForm, type AnswerType, type SecondaryQuestion } from "./question-bank";
import { clonePatientFacts } from "./adaptive-sim";

/** Only rank questions against the most condition-relevant survivors (the trials
 *  we'd actually surface), and cap the cohort so the in-memory dedup stays cheap. */
const QUESTION_COHORT_CAP = 80;

/**
 * Build the top-`max` questions most worth asking this patient before spending on
 * LLM review — prioritized by how many condition-relevant survivors each missing
 * fact gates (× hard-filter/exclusion weight ÷ answer burden).
 */
export function buildSuggestedQuestions(
  survivors: DeterministicMatchResult[],
  facts: PatientFacts,
  trialByNct: Map<string, TrialNormalized>,
  max = 5
): SecondaryQuestion[] {
  if (survivors.length === 0) return [];
  const relOf = (nct: string) => retrievalRelevance(facts.conditions, trialByNct.get(nct)?.conditions ?? [], trialByNct.get(nct)?.title ?? "");
  const cohort = [...survivors].sort((a, b) => relOf(b.nct_id) - relOf(a.nct_id)).slice(0, QUESTION_COHORT_CAP);

  const items = cohort.flatMap((d) => d.llm_required_criteria.map((c) => ({ nct_id: d.nct_id, criterion: c })));
  if (items.length === 0) return [];

  const qset = buildCanonicalSet(items);
  const relevanceByNct = new Map(cohort.map((d) => [d.nct_id, relOf(d.nct_id)]));
  const prioritized = prioritizeMissingFacts(qset, facts, relevanceByNct);
  return generateSecondaryForm(prioritized, max);
}

/** One answered question coming back from the client. */
export interface AnswerInput {
  mapsTo: string;
  answer_type: AnswerType;
  value: string;
  /** Term to append for list write-paths (echoed from the question's store_term). */
  store_term?: string;
}

function cleanStage(v: string): string | null {
  if (/not sure/i.test(v)) return null;
  if (/metasta/i.test(v)) return "metastatic";
  if (/locally advanced/i.test(v)) return "locally advanced";
  if (/early|local/i.test(v)) return "early stage";
  return v;
}

/**
 * Apply secondary-form answers onto a copy of the patient's facts. Values are
 * normalized to the shapes the deterministic matcher reads (biomarker
 * positive/negative, numeric labs, treatment/comorbidity terms), so answering a
 * question actually flips its criteria from "unknown" to met/not-met. Unknown or
 * "Not sure" answers are left missing (never fabricated).
 */
export function applyAnswersToFacts(facts: PatientFacts, answers: AnswerInput[]): PatientFacts {
  const f = clonePatientFacts(facts);
  for (const a of answers) {
    const v = (a.value ?? "").trim();
    if (!v) continue;

    if (a.mapsTo.startsWith("biomarkers.")) {
      const key = a.mapsTo.slice("biomarkers.".length);
      const norm = /^pos/i.test(v) ? "positive" : /^neg/i.test(v) ? "negative" : null;
      if (norm) f.biomarkers[key] = norm; // "Not sure" / "I don't have this result" → leave missing
    } else if (a.mapsTo.startsWith("labs.")) {
      const key = a.mapsTo.slice("labs.".length);
      const m = v.match(/-?\d+(\.\d+)?/); // ECOG options like "2 — ..." and plain numbers
      if (m && /not sure/i.test(v) === false) f.labs[key] = Number(m[0]);
    } else if (a.mapsTo === "prior_treatments[]") {
      if (/^y/i.test(v) && a.store_term) f.prior_treatments.push(a.store_term);
    } else if (a.mapsTo === "comorbidities[]") {
      if (/^y/i.test(v) && a.store_term) f.comorbidities.push(a.store_term);
    } else if (a.mapsTo === "condition_stage") {
      const s = cleanStage(v);
      if (s) f.condition_stage = s;
    } else if (a.mapsTo === "pregnant") {
      if (/^y/i.test(v)) f.pregnant = true;
      else if (/^n/i.test(v)) f.pregnant = false; // "Not applicable" → leave null
    }
  }
  return f;
}
