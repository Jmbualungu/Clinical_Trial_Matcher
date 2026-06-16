/**
 * Layered Trial Matcher v0.2 — type definitions (spec §5).
 *
 * These types model the deterministic-first → dedup → batched-LLM pipeline.
 * They are intentionally separate from the live CTML pipeline types in
 * `lib/schema/ctml.ts`. Note the result type is exported as `LayeredMatchResult`
 * (the spec calls it `TrialMatchResult`) to avoid colliding with the existing
 * `TrialMatchResult` in `lib/schema/ctml.ts`.
 */

export const CRITERIA_VERSION = "v0.2";

// ---- Trial side ----

export interface TrialLocation {
  facility_name: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  zip: string | null;
  lat: number | null;
  lng: number | null;
  is_recruiting: boolean;
}

export interface TrialNormalized {
  nct_id: string;
  title: string;
  status: string;
  conditions: string[];
  interventions: string[];
  phases: string[];
  locations: TrialLocation[];
  min_age: number | null;
  max_age: number | null;
  sex: "all" | "male" | "female";
  accepts_healthy_volunteers: boolean | null;
  eligibility_text_raw: string;
  inclusion_text: string;
  exclusion_text: string;
}

export type CriterionType =
  | "age"
  | "sex"
  | "pregnancy"
  | "healthy_volunteer"
  | "condition"
  | "comorbidity"
  | "stage"
  | "biomarker"
  | "prior_treatment"
  | "lab_threshold"
  | "administrative"
  | "other";

export interface BinaryCriterion {
  criterion_id: string;
  type: CriterionType;
  operator: string; // ">=", "<", "has_condition", "is_not", "no_pregnancy", ...
  value: string | number | null;
  source_text: string;
  inclusion_or_exclusion: "inclusion" | "exclusion";
  confidence: number;
  parser: string; // "regex" | "dictionary" | "lab_threshold" | "structured_field" | "ctml"
  hard_filter_allowed: boolean; // may this criterion cause a hard exclusion in v0.2?
}

// ---- Patient side ----

export interface PatientFacts {
  age: number | null;
  sex: "male" | "female" | null;
  pregnant: boolean | null;
  conditions: string[];
  condition_stage: string | null;
  comorbidities: string[]; // other active conditions / known exclusionary factors
  biomarkers: Record<string, string>; // { HER2: "negative", ... }
  prior_treatments: string[];
  medications: string[]; // current medications
  labs: Record<string, number>; // labs + vitals/scores: { ANC: 1800, systolic_bp: 150, LVEF: 60, ECOG: 1 }
  zip: string | null;
  lat: number | null;
  lng: number | null;
  travel_radius_miles: number | null;
  preferences: Record<string, boolean>;
}

/** Projection: only the fields a given criterion set references (§6). */
export type ProjectedPatientFacts = Partial<PatientFacts>;

/** Keys of PatientFacts — used to drive projection. */
export type PatientFactField = keyof PatientFacts;

// ---- Results ----

export type CriterionStatus =
  | "met"
  | "not_met"
  | "unknown_patient_data"
  | "requires_llm_review";

export type LlmCriterionStatus =
  | "met"
  | "not_met"
  | "possibly_met"
  | "unknown_patient_data";

export type TrialLevelStatus =
  | "likely_potential_match"
  | "possible_match_missing_info"
  | "unlikely_match"
  | "excluded"
  | "needs_clinical_review";

export type ConfidenceBand = "high" | "medium" | "low";

export interface CriterionEvaluationResult {
  criterion_id: string;
  status: CriterionStatus;
  reason?: string;
  confidence_band?: ConfidenceBand;
  patient_fact?: string;
}

export type MatchTier = "strong" | "possible" | "needs_info" | "unlikely";

export interface MatchExplanation {
  why_fit: string[];
  missing_info: string[];
  may_exclude: string[];
  what_to_ask: string[];
}

export interface DeterministicMatchResult {
  nct_id: string;
  hard_exclusions: CriterionEvaluationResult[];
  met_criteria: CriterionEvaluationResult[];
  unknown_criteria: CriterionEvaluationResult[];
  llm_required_criteria: BinaryCriterion[];
  pre_llm_score: number;
  explanation_summary: string;
}

// ---- Dedup / canonical layer (§4.2, §6) — in-memory for the pilot ----

export interface CanonicalCriterion {
  canonical_id: string;
  criteria_version: string;
  canonical_hash: string;
  normalized_text: string;
  raw_exemplar_text: string;
  criterion_type: CriterionType | string;
  referenced_fact_fields: PatientFactField[];
  /** True if any trial using this criterion may hard-exclude on it (gating weight). */
  hard_filter_allowed: boolean;
  /** "exclusion" if any contributing criterion is an exclusion (polarity weight). */
  inclusion_or_exclusion: "inclusion" | "exclusion";
}

export interface CanonicalCriterionEdge {
  canonical_id: string;
  nct_id: string;
  trial_criterion_id: string;
}

export interface CanonicalVerdict {
  canonical_id: string;
  patient_facts_hash: string;
  status: LlmCriterionStatus;
  explanation: string;
  missing_information: string[];
  confidence: number;
  needs_review?: boolean;
}

// ---- LLM batch contract (§7) ----

export interface LlmBatchReviewInput {
  patient_facts: ProjectedPatientFacts; // sent ONCE for the whole batch
  canonical_criteria: {
    canonical_id: string;
    criterion_type: string;
    text: string;
    why_llm_needed: string;
  }[];
}

export interface LlmBatchReviewOutput {
  verdicts: {
    canonical_id: string;
    status: LlmCriterionStatus;
    explanation: string;
    missing_information: string[];
    confidence: number;
  }[];
}

export interface LayeredMatchResult {
  nct_id: string;
  title: string;
  trial_level_result: TrialLevelStatus;
  matched_criteria: CriterionEvaluationResult[];
  open_criteria: { criterion_id: string; source_text: string; status: string }[];
  condition_relevance: number; // 0..1, drives ranking (spec §11 priority #2)
  rank_score: number;
  confidence: number; // 0..1 aggregate match confidence
  score_100: number; // 0..100 additive ranking score (spec §6)
  tier: MatchTier;
  tier_label: string;
  distance_miles: number | null;
  explanation: MatchExplanation;
  user_facing_summary: string; // "potential match" framing only
}
