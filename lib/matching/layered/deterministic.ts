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
import { biomarkerHits, treatmentHits, mentionsStage, drugsMatchingClass } from "./adaptive";
import { comorbidityToken } from "./extractors";

// ── Deterministic resolution of clinical criteria the regex layer used to punt to
// the LLM (biomarker / stage / prior treatment). All are hard_filter_allowed=false,
// so a wrong verdict is only a soft ranking signal — NEVER a hard exclusion. Each
// parses conservatively and falls back to requires_llm_review when unsure. ──

/** Required polarity stated by a biomarker criterion line, or null if ambiguous. */
function biomarkerPolarity(text: string): "positive" | "negative" | null {
  const neg = /\bnegative\b|\bwild[\s-]?type\b|\bwt\b|non-?amplified|\bnot (mutat|amplif|express)|\babsence of\b/i.test(text);
  const pos = /\bpositive\b|\bmutat(ion|ed|ant)\b|amplif|\bexpress(ion|ing|es)?\b|rearrang|\balteration\b|\bharbor|\bpresence of\b|\b(l858r|del19|t790m|v600|exon\s*\d+)\b/i.test(text);
  if (pos && !neg) return "positive";
  if (neg && !pos) return "negative";
  return null; // ambiguous or mixed → let the LLM decide
}

function patientBiomarkerStatus(v: string | undefined): "positive" | "negative" | null {
  if (!v) return null;
  if (/^pos|\bpositive\b|\+|mutat|amplif|\bhigh\b/i.test(v)) return "positive";
  if (/^neg|\bnegative\b|wild|^-|\babsent\b|\blow\b/i.test(v)) return "negative";
  return null;
}

function evalBiomarker(c: BinaryCriterion, p: PatientFacts): CriterionStatus {
  const text = c.source_text.toLowerCase();
  const markers = biomarkerHits(text);
  if (markers.length !== 1) return "requires_llm_review"; // 0 or multiple markers → ambiguous
  const required = biomarkerPolarity(text);
  if (!required) return "requires_llm_review";
  const status = patientBiomarkerStatus(p.biomarkers[markers[0]]);
  if (status === null) return "unknown_patient_data"; // patient hasn't provided it → no LLM either
  const satisfies = status === required;
  const eligible = c.inclusion_or_exclusion === "inclusion" ? satisfies : !satisfies;
  return eligible ? "met" : "not_met";
}

/** Coarse stage band: 1 = early/localized, 2 = locally advanced/regional, 3 = advanced/metastatic. */
function stageBand(text: string): number | null {
  const t = text.toLowerCase();
  if (/locally advanced|\bstage\s*(iii|3)\b|regional/.test(t) && !/\bmetasta|\bstage\s*(iv|4)\b/.test(t)) return 2;
  if (/\bmetasta|\bm1\b|\bstage\s*(iv|4)\b|\badvanced\b/.test(t)) return 3;
  if (/\bearly\b|\blocaliz(ed|ation)\b|\bstage\s*(i|ii|1|2)\b|\bresectable\b|\bin situ\b|non-?metasta/.test(t)) return 1;
  return null;
}

function evalStage(c: BinaryCriterion, p: PatientFacts): CriterionStatus {
  if (!mentionsStage(c.source_text.toLowerCase())) return "requires_llm_review";
  const req = stageBand(c.source_text);
  if (req == null) return "requires_llm_review";
  if (!p.condition_stage) return "unknown_patient_data";
  const pat = stageBand(p.condition_stage);
  if (pat == null) return "unknown_patient_data";
  if (pat === req) return c.inclusion_or_exclusion === "inclusion" ? "met" : "not_met";
  // Only the unambiguous extremes (early vs metastatic) become a soft miss; adjacent
  // bands stay unknown to avoid misreading stage RANGES like "III–IV".
  if (Math.abs(pat - req) >= 2) return c.inclusion_or_exclusion === "inclusion" ? "not_met" : "met";
  return "unknown_patient_data";
}

function evalComorbidity(c: BinaryCriterion, p: PatientFacts): CriterionStatus {
  const token = String(c.value ?? "").toLowerCase();
  if (!token) return "requires_llm_review";
  // Re-derive the comorbidity token from each patient-disclosed condition so
  // free-text ("HIV+", "a-fib", "prior breast cancer") maps to the same token.
  const disclosed = new Set(
    [...p.comorbidities, ...p.conditions].map((s) => comorbidityToken(s)).filter((t): t is string => Boolean(t))
  );
  const has = disclosed.has(token);
  // The criterion is an exclusion (typed only on exclusion lines): having the
  // condition → not_met (excluded — soft). Absent is only trustworthy if the
  // patient actually listed comorbidities; otherwise we don't know.
  if (has) return "not_met";
  if (p.comorbidities.length > 0) return "met";
  return "unknown_patient_data";
}

function evalPriorTreatment(c: BinaryCriterion, p: PatientFacts): CriterionStatus {
  const text = c.source_text.toLowerCase();
  const classes = treatmentHits(text);
  if (classes.length !== 1) return "requires_llm_review"; // 0 or multiple → ambiguous
  const pool = [...p.prior_treatments, ...p.medications];
  const had = drugsMatchingClass(classes[0], pool).length > 0;

  const naive = /\bna[iï]ve\b|no prior|without (any )?prior|never (received|been treated|treated)|no previous/.test(text);
  const requiresPrior = /previously (received|treated)|refractory|relapsed|progress(ed|ion) (on|after|following)|received at least|must have (had|received)|\bprior\b/.test(text);
  // "naive"/"no prior" wins over a bare "prior" mention (e.g. "no prior X" contains
  // "prior" but means treatment-naive).
  let mustHave: boolean;
  if (naive) mustHave = false;
  else if (requiresPrior) mustHave = true;
  else return "requires_llm_review"; // ambiguous direction

  // Can't confirm absence if the patient listed no treatments at all.
  if (!had && pool.length === 0) return "unknown_patient_data";

  const satisfies = mustHave === had;
  const eligible = c.inclusion_or_exclusion === "inclusion" ? satisfies : !satisfies;
  return eligible ? "met" : "not_met";
}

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
    case "biomarker":
      return evalBiomarker(c, p);
    case "stage":
      return evalStage(c, p);
    case "prior_treatment":
      return evalPriorTreatment(c, p);
    case "comorbidity":
      return evalComorbidity(c, p);
    default:
      // "other" residue → not deterministically resolvable; route to the LLM.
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
