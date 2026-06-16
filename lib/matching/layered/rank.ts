/**
 * Layered matcher — assembly + ranking (spec §11).
 *
 * Maps a trial's deterministic result + fanned LLM verdicts to a user-facing
 * `LayeredMatchResult` with "potential match" framing ONLY, then ranks
 * survivors per spec §11 priority order.
 */

import type {
  ConfidenceBand,
  CriterionEvaluationResult,
  DeterministicMatchResult,
  LayeredMatchResult,
  LlmCriterionStatus,
  MatchExplanation,
  MatchTier,
  PatientFacts,
  TrialLevelStatus,
  TrialNormalized,
} from "./types";
import { enforcePotentialMatchFraming } from "./safety-language";
import { retrievalRelevance } from "./condition-synonyms";
import { nearestSiteMiles } from "./geo";

export interface FannedVerdict {
  status: LlmCriterionStatus;
  explanation: string;
  missing_information: string[];
  confidence: number;
  needs_review: boolean;
}

function band(conf: number): ConfidenceBand {
  return conf >= 0.8 ? "high" : conf >= 0.5 ? "medium" : "low";
}

/** Best-effort attribution of the patient fact a structured criterion used. */
function factForCriterion(criterionId: string, facts: PatientFacts): string | undefined {
  if (criterionId.startsWith("age")) return facts.age != null ? `age ${facts.age}` : undefined;
  if (criterionId === "sex") return facts.sex ? `sex ${facts.sex}` : undefined;
  if (criterionId === "pregnancy") return facts.pregnant != null ? `pregnant ${facts.pregnant}` : undefined;
  if (criterionId === "condition") return facts.conditions.length ? `condition ${facts.conditions.join(", ")}` : undefined;
  return undefined;
}

const TIER_LABELS: Record<MatchTier, string> = {
  strong: "Strong option to discuss",
  possible: "May be worth reviewing",
  needs_info: "Needs more information",
  unlikely: "Unlikely match",
};

function tierFor(score: number): MatchTier {
  return score >= 85 ? "strong" : score >= 65 ? "possible" : score >= 40 ? "needs_info" : "unlikely";
}

function shorten(s: string, n = 80): string {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
}

function statusLabel(s: TrialLevelStatus): string {
  switch (s) {
    case "likely_potential_match":
      return "a potential match worth discussing";
    case "possible_match_missing_info":
      return "a possible match, pending more information";
    case "unlikely_match":
      return "less likely to be a fit";
    case "needs_clinical_review":
      return "in need of clinician review";
    default:
      return "not a match";
  }
}

function buildSummary(
  trial: TrialNormalized,
  level: TrialLevelStatus,
  openCount: number
): string {
  const base =
    level === "excluded"
      ? `Based on the information provided, this trial does not appear to be a match.`
      : `This trial may be ${statusLabel(level)}.` +
        (openCount > 0
          ? ` Some details would need to be confirmed before eligibility can be assessed.`
          : ``);
  // enforcePotentialMatchFraming guarantees a hedge phrase + next-step framing.
  return enforcePotentialMatchFraming(base);
}

/**
 * Assemble the per-trial result. `verdictByCriterionId` carries the LLM verdict
 * fanned back to this trial's criteria (keyed by trial_criterion_id).
 */
export function assembleMatchResult(
  trial: TrialNormalized,
  det: DeterministicMatchResult,
  verdictByCriterionId: Map<string, FannedVerdict>,
  facts: PatientFacts
): LayeredMatchResult {
  const patientConditions = facts.conditions;
  // Deterministic met criteria are high-confidence; attribute the fact used.
  const matched_criteria: CriterionEvaluationResult[] = det.met_criteria.map((m) => ({
    ...m,
    confidence_band: "high" as ConfidenceBand,
    patient_fact: factForCriterion(m.criterion_id, facts),
  }));
  const open_criteria: LayeredMatchResult["open_criteria"] = [];

  // Deterministic unknowns / soft misses are open.
  for (const u of det.unknown_criteria) {
    open_criteria.push({
      criterion_id: u.criterion_id,
      source_text: u.reason ?? "",
      status: u.status,
    });
  }

  // Fan LLM verdicts onto this trial's llm_required criteria, RESPECTING polarity:
  // for an exclusion criterion a "met" verdict means the patient meets the
  // exclusion → counts AGAINST the match; "not_met" means the exclusion is
  // cleared → counts FOR it. Inclusion criteria are the natural mapping.
  let llmNotMet = 0;
  let llmMetOrPossible = 0;
  let anyNeedsReview = false;
  const verdictConfidences: number[] = [];
  for (const c of det.llm_required_criteria) {
    const v = verdictByCriterionId.get(c.criterion_id);
    if (!v) continue;
    verdictConfidences.push(v.confidence);
    if (v.needs_review) anyNeedsReview = true;
    const isExclusion = c.inclusion_or_exclusion === "exclusion";

    let effect: "satisfied" | "violated" | "unknown";
    if (v.status === "unknown_patient_data") {
      effect = "unknown";
    } else if (v.status === "met" || v.status === "possibly_met") {
      effect = isExclusion ? "violated" : "satisfied";
    } else {
      // not_met
      effect = isExclusion ? "satisfied" : "violated";
    }

    if (effect === "satisfied") {
      llmMetOrPossible++;
      matched_criteria.push({ criterion_id: c.criterion_id, status: "met", reason: c.source_text, confidence_band: band(v.confidence) });
    } else if (effect === "violated") {
      llmNotMet++;
      open_criteria.push({
        criterion_id: c.criterion_id,
        source_text: c.source_text,
        status: isExclusion ? "exclusion_met" : "not_met",
      });
    } else {
      open_criteria.push({
        criterion_id: c.criterion_id,
        source_text: c.source_text,
        status: "unknown_patient_data",
      });
    }
  }
  const unresolvedLlm = det.llm_required_criteria.filter((c) => !verdictByCriterionId.has(c.criterion_id)).length;

  // ---- Trial-level status (recall-first) ----
  // needs_clinical_review is reserved for genuine model/parse failures, not for
  // ordinary "missing patient data" (which is just possible_match_missing_info).
  let level: TrialLevelStatus;
  if (det.hard_exclusions.length > 0) {
    level = "excluded";
  } else if (anyNeedsReview) {
    level = "needs_clinical_review";
  } else if (llmNotMet > matched_criteria.length) {
    level = "unlikely_match";
  } else if (open_criteria.length > 0) {
    level = "possible_match_missing_info";
  } else {
    level = "likely_potential_match";
  }

  // ---- Rank score (0..1); excluded pinned low ----
  const metCount = matched_criteria.length;
  const denom = metCount + open_criteria.length || 1;
  let rank_score =
    level === "excluded" ? 0 : (metCount + 0.5 * llmMetOrPossible) / denom;
  rank_score = Math.max(0, Math.min(1, rank_score - 0.1 * llmNotMet));

  const condition_relevance = retrievalRelevance(patientConditions, trial.conditions, trial.title);

  // ---- Distance & location preference ----
  const distance_miles = nearestSiteMiles(facts, trial.locations);
  const radius = facts.travel_radius_miles ?? null;
  const locationPref =
    distance_miles == null ? 5 : radius == null ? 8 : distance_miles <= radius ? 10 : 0;
  const recruiting = /recruit/i.test(trial.status) ? 10 : 0;

  // ---- Aggregate confidence (0..1), kept for compatibility ----
  const totalCrit = matched_criteria.length + open_criteria.length || 1;
  const resolvedFrac = matched_criteria.length / totalCrit;
  const meanVerdictConf =
    verdictConfidences.length > 0
      ? verdictConfidences.reduce((a, b) => a + b, 0) / verdictConfidences.length
      : resolvedFrac;
  const confidence =
    level === "excluded"
      ? 0
      : Math.max(0, Math.min(1, 0.35 * condition_relevance + 0.3 * resolvedFrac + 0.25 * meanVerdictConf - 0.25 * llmNotMet));

  // ---- 0–100 additive score (spec §6; tunable) ----
  const exclViolated = open_criteria.filter((o) => o.status === "not_met" || o.status === "exclusion_met").length;
  const missingFacts = open_criteria.filter((o) => o.status === "unknown_patient_data").length;
  const score_100 =
    level === "excluded"
      ? 0
      : Math.max(0, Math.min(100,
          40 * condition_relevance +
            locationPref +
            recruiting +
            20 * resolvedFrac -
            15 * exclViolated -
            Math.min(15, 2 * missingFacts) -
            Math.min(10, unresolvedLlm)
        ));
  const tier = level === "excluded" ? "unlikely" : tierFor(score_100);

  // ---- Structured explanation (spec §Phase 4) ----
  const why_fit = matched_criteria.slice(0, 6).map((m) => shorten(m.reason ?? m.criterion_id));
  const missing_info = open_criteria.filter((o) => o.status === "unknown_patient_data").slice(0, 6).map((o) => shorten(o.source_text));
  const may_exclude = open_criteria.filter((o) => o.status === "not_met" || o.status === "exclusion_met").slice(0, 6).map((o) => shorten(o.source_text));
  const what_to_ask = [...may_exclude, ...missing_info].slice(0, 4).map((t) => `Ask your care team whether "${t}" applies to you.`);
  if (distance_miles != null && radius != null && distance_miles > radius) {
    what_to_ask.push(`Nearest site is ~${Math.round(distance_miles)} mi away (beyond your ${radius} mi preference) — ask about remote visits.`);
  }
  const explanation: MatchExplanation = { why_fit, missing_info, may_exclude, what_to_ask };

  return {
    nct_id: trial.nct_id,
    title: trial.title,
    trial_level_result: level,
    matched_criteria,
    open_criteria,
    condition_relevance,
    rank_score,
    confidence,
    score_100: Math.round(score_100),
    tier,
    tier_label: TIER_LABELS[tier],
    distance_miles: distance_miles == null ? null : Math.round(distance_miles),
    explanation,
    user_facing_summary: buildSummary(trial, level, open_criteria.length),
  };
}

const STATUS_RANK: Record<TrialLevelStatus, number> = {
  likely_potential_match: 0,
  possible_match_missing_info: 1,
  needs_clinical_review: 2,
  unlikely_match: 3,
  excluded: 4,
};

/** Rank survivors per spec §11: exclusion GATE → condition relevance → tier → score. */
export function rankSurvivors(results: LayeredMatchResult[]): LayeredMatchResult[] {
  return [...results].sort((a, b) => {
    // 1. Hard-exclusion gate: excluded trials always last.
    const ea = a.trial_level_result === "excluded" ? 1 : 0;
    const eb = b.trial_level_result === "excluded" ? 1 : 0;
    if (ea !== eb) return ea - eb;
    // 2. Condition-match confidence (spec §11 #2) — dominates the soft-criteria
    //    tier so an LLM-demoted on-condition trial still outranks an unrelated one.
    if (b.condition_relevance !== a.condition_relevance) return b.condition_relevance - a.condition_relevance;
    // 3. Status tier (likely > possible > unlikely > needs_review).
    const sa = STATUS_RANK[a.trial_level_result];
    const sb = STATUS_RANK[b.trial_level_result];
    if (sa !== sb) return sa - sb;
    // 4. 0–100 score, then fewer open criteria.
    if (b.score_100 !== a.score_100) return b.score_100 - a.score_100;
    if (b.rank_score !== a.rank_score) return b.rank_score - a.rank_score;
    return a.open_criteria.length - b.open_criteria.length;
  });
}
