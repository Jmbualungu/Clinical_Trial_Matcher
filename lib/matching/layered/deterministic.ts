/**
 * Layered matcher — deterministic evaluation (spec §3 step 3, §12 task 7, §9).
 *
 * Evaluates extracted binary criteria against patient facts WITHOUT the LLM.
 *
 * Safety rule (recall-first, spec §2.1): hard-exclude ONLY on a clear violation
 * of a `hard_filter_allowed` criterion. When uncertain, never exclude — mark
 * `unknown_patient_data` (or route to the LLM via `requires_llm_review`).
 */

import type {
  BinaryCriterion,
  CriterionEvaluationResult,
  CriterionStatus,
  DeterministicMatchResult,
  PatientFacts,
} from "./types";
import { extractLabThreshold, compareLab } from "./labs";
import { matchCondition } from "./condition-synonyms";

function evalAge(c: BinaryCriterion, p: PatientFacts): CriterionStatus {
  if (p.age == null) return "unknown_patient_data";
  const v = Number(c.value);
  if (Number.isNaN(v)) return "unknown_patient_data";
  if (c.operator === ">=") return p.age >= v ? "met" : "not_met";
  if (c.operator === "<=") return p.age <= v ? "met" : "not_met";
  return "unknown_patient_data";
}

function evalSex(c: BinaryCriterion, p: PatientFacts): CriterionStatus {
  if (p.sex == null) return "unknown_patient_data";
  return p.sex === c.value ? "met" : "not_met";
}

function evalHealthyVolunteer(p: PatientFacts): CriterionStatus {
  // Trial does NOT accept healthy volunteers. A patient who reports conditions
  // is not a healthy volunteer → met. If we can't tell (no conditions listed),
  // do NOT exclude — mark unknown.
  return p.conditions.length > 0 ? "met" : "unknown_patient_data";
}

function evalPregnancy(p: PatientFacts): CriterionStatus {
  if (p.pregnant == null) return "unknown_patient_data";
  return p.pregnant ? "not_met" : "met";
}

function evalCondition(c: BinaryCriterion, p: PatientFacts): CriterionStatus {
  const trialTerms = String(c.value ?? "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  const m = matchCondition(p.conditions, trialTerms);
  if (m.matched && m.confidence === "high") return "met";
  // Confident MISMATCH (both sides resolve to known-but-different concepts) →
  // not_met. Since condition is hard_filter_allowed, this excludes the trial —
  // per spec §9, condition hard-excludes ONLY at high confidence. When a side is
  // unresolved (low confidence), fall through to unknown and keep the trial.
  if (m.mismatch) return "not_met";
  return "unknown_patient_data";
}

function evalLab(c: BinaryCriterion, p: PatientFacts): CriterionStatus {
  const threshold = extractLabThreshold(c.source_text);
  if (!threshold) return "requires_llm_review";
  return compareLab(threshold, p.labs);
}

/** Evaluate one criterion → status. */
export function evaluateCriterion(c: BinaryCriterion, p: PatientFacts): CriterionStatus {
  switch (c.type) {
    case "age":
      return evalAge(c, p);
    case "sex":
      return evalSex(c, p);
    case "healthy_volunteer":
      return evalHealthyVolunteer(p);
    case "pregnancy":
      return evalPregnancy(p);
    case "condition":
      return evalCondition(c, p);
    case "lab_threshold":
      return evalLab(c, p);
    case "administrative":
      // Site-confirmed boilerplate (consent, compliance, …) — not patient-data
      // resolvable, but NEVER worth an LLM call. Stays an open "confirm with
      // study team" item at zero LLM cost.
      return "unknown_patient_data";
    default:
      // stage / biomarker / prior_treatment / other → not deterministically
      // resolvable; route to the LLM.
      return "requires_llm_review";
  }
}

export function evaluateDeterministicCriteria(
  nct_id: string,
  criteria: BinaryCriterion[],
  patientFacts: PatientFacts
): DeterministicMatchResult {
  const hard_exclusions: CriterionEvaluationResult[] = [];
  const met_criteria: CriterionEvaluationResult[] = [];
  const unknown_criteria: CriterionEvaluationResult[] = [];
  const llm_required_criteria: BinaryCriterion[] = [];

  for (const c of criteria) {
    const status = evaluateCriterion(c, patientFacts);
    const result: CriterionEvaluationResult = {
      criterion_id: c.criterion_id,
      status,
      reason: c.source_text,
    };

    if (status === "requires_llm_review") {
      llm_required_criteria.push(c);
      unknown_criteria.push(result);
      continue;
    }
    if (status === "met") {
      met_criteria.push(result);
      continue;
    }
    if (status === "not_met") {
      if (c.hard_filter_allowed) {
        hard_exclusions.push(result);
      } else {
        // Soft miss — recorded for explainability, but does NOT exclude.
        unknown_criteria.push(result);
      }
      continue;
    }
    // unknown_patient_data
    unknown_criteria.push(result);
  }

  const metCount = met_criteria.length;
  const denom = metCount + unknown_criteria.length + llm_required_criteria.length;
  const pre_llm_score =
    hard_exclusions.length > 0 ? 0 : denom === 0 ? 0.5 : metCount / denom;

  const explanation_summary =
    hard_exclusions.length > 0
      ? `Excluded on ${hard_exclusions.length} hard criterion/criteria.`
      : `${metCount} met, ${unknown_criteria.length} open, ${llm_required_criteria.length} need review.`;

  return {
    nct_id,
    hard_exclusions,
    met_criteria,
    unknown_criteria,
    llm_required_criteria,
    pre_llm_score,
    explanation_summary,
  };
}
