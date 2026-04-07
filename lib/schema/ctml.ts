/**
 * CTML-inspired JSON schema for structured eligibility representation.
 * Captures nested boolean logic, cohort hierarchy, inclusion/exclusion,
 * and criterion-level metadata needed for explainable matching.
 */

export type CriterionType = "inclusion" | "exclusion";
export type HardnessLevel = "hard" | "soft" | "conditional";
export type CriterionResult = "met" | "not_met" | "unknown";
export type ParseConfidence = "high" | "medium" | "low" | "failed";
export type MatchStatus = "possible_match" | "likely_excluded" | "insufficient_info";
export type BooleanOperator = "AND" | "OR" | "NOT";

/** A single atomic eligibility criterion */
export interface Criterion {
  id: string;                          // e.g. "inc_001", "exc_003"
  type: CriterionType;
  hardness: HardnessLevel;
  text: string;                        // Original criterion text
  normalized_text?: string;            // Cleaned/normalized version
  requires_verification: boolean;      // True if lab/imaging/clinical data needed
  icd10_codes?: string[];
  mesh_terms?: string[];
  cohort_id?: string;                  // If criterion belongs to a specific cohort
  notes?: string;                      // Parser notes on ambiguity
}

/** A group of criteria combined with a boolean operator */
export interface CriterionGroup {
  operator: BooleanOperator;
  criteria: Array<Criterion | CriterionGroup>;
  cohort_id?: string;
  label?: string;                      // e.g. "Arm A", "Phase 2 only"
}

/** A named cohort with its own eligibility rules */
export interface Cohort {
  id: string;
  label: string;
  eligibility: CriterionGroup;
}

/** Top-level CTML document for a single trial */
export interface CTMLDocument {
  nct_id: string;
  parser_version: string;
  parse_confidence: ParseConfidence;
  parsed_at: string;                   // ISO timestamp
  min_age_years?: number;
  max_age_years?: number;
  sex: "ALL" | "MALE" | "FEMALE";
  accepts_healthy_volunteers: boolean;
  inclusion: CriterionGroup;
  exclusion: CriterionGroup;
  cohorts?: Cohort[];                  // Populated if trial has cohort-specific rules
  parse_notes?: string;               // Parser-level notes on quality or issues
}

/** Per-criterion result from LLM reasoning */
export interface CriterionMatchResult {
  criterion_id: string;
  type: CriterionType;
  text: string;
  result: CriterionResult;
  explanation: string;                 // Plain-language explanation for patient/clinician
  requires_verification: boolean;
  confidence: number;                  // 0.0 - 1.0
}

/** Full match result for a user profile against a trial */
export interface TrialMatchResult {
  nct_id: string;
  user_id: string;
  retrieval_score: number;             // Stage 1 SQL narrowing score (0.0 - 1.0)
  reasoning_score: number;             // Stage 2 LLM reasoning score (0.0 - 1.0)
  final_rank?: number;
  match_status: MatchStatus;
  criteria_results: CriterionMatchResult[];
  hard_exclusions: string[];           // criterion_ids that are hard exclusions and not_met
  unknowns: string[];                  // criterion_ids with unknown result
  patient_summary: string;             // Plain-language summary for patient display
  clinician_summary?: string;          // Structured summary for clinician mode
  freshness_verified_at?: string;      // ISO timestamp of last ClinicalTrials.gov check
  created_at: string;
}
