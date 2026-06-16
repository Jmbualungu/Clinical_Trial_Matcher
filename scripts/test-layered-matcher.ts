/**
 * Layered trial matcher — unit assertions (spec §12 task 10).
 *
 * The repo has no test runner (evals + tsx scripts serve that role), so this is
 * a lightweight tsx assertion harness that exits non-zero on failure.
 *
 * Run: npx tsx scripts/test-layered-matcher.ts   (npm run test:layered)
 * No DB, no network, no LLM.
 */

import type { CTMLDocument, Criterion, CriterionGroup } from "@/lib/schema/ctml";
import type { TrialNormalized } from "@/lib/matching/layered/types";
import { extractBinaryCriteria } from "@/lib/matching/layered/extractors";
import { evaluateDeterministicCriteria, evaluateCriterion } from "@/lib/matching/layered/deterministic";
import { extractLabThreshold, compareLab } from "@/lib/matching/layered/labs";
import { buildCanonicalSet, normalizeCriterionText } from "@/lib/matching/layered/dedup";
import {
  normalizePatientProfile,
  normalizeAppTrial,
  patientFactsFromIntake,
  type AppTrialRow,
  type IntakeRow,
} from "@/lib/matching/layered/normalize";
import { runLayeredPilot } from "@/lib/matching/layered/pilot";
import { criterionToCacheRow, requiresLlmReview } from "@/lib/matching/layered/persistence";
import { assembleMatchResult, type FannedVerdict } from "@/lib/matching/layered/rank";
import { parseLlmBatchOutput, batchCanonicals, runBatchesParallel } from "@/lib/matching/layered/llm-batch";
import { isCandidate } from "@/lib/matching/layered/candidates";
import { retrievalRelevance } from "@/lib/matching/layered/condition-synonyms";
import { haversineMiles } from "@/lib/matching/layered/geo";
import { VerdictCache } from "@/lib/matching/layered/dedup";
import { prioritizeMissingFacts, isFactMissing, type MissingFactCandidate } from "@/lib/matching/layered/adaptive";
import { generateSecondaryForm } from "@/lib/matching/layered/question-bank";
import { toGenericProfile, applyAnswers } from "@/lib/matching/layered/adaptive-sim";
import { applyAnswersToFacts } from "@/lib/matching/layered/questions";
import { estimateCost } from "@/lib/llm/pricing";
import { selectCanonicalsWithinBudget, effectiveCanonicalCap, maxCanonicalsForCost } from "@/lib/matching/layered/budget";
import type { LlmUsage } from "@/lib/llm/client";
import type { BinaryCriterion, CanonicalCriterion } from "@/lib/matching/layered/types";

// ---- tiny assertion harness ----
let passed = 0;
let failed = 0;
function check(name: string, cond: boolean, detail = "") {
  if (cond) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

// ---- builders ----
function inc(id: string, text: string): Criterion {
  return { id, type: "inclusion", hardness: "soft", text, requires_verification: false };
}
function exc(id: string, text: string): Criterion {
  return { id, type: "exclusion", hardness: "hard", text, requires_verification: false };
}
function group(criteria: Criterion[]): CriterionGroup {
  return { operator: "AND", criteria };
}
function makeCtml(
  nct_id: string,
  incC: Criterion[],
  excC: Criterion[]
): CTMLDocument {
  return {
    nct_id,
    parser_version: "test",
    parse_confidence: "high",
    parsed_at: "2026-01-01T00:00:00Z",
    sex: "ALL",
    accepts_healthy_volunteers: false,
    inclusion: group(incC),
    exclusion: group(excC),
  };
}
function makeTrial(p: Partial<TrialNormalized> & { nct_id: string }): TrialNormalized {
  return {
    nct_id: p.nct_id,
    title: p.title ?? `Trial ${p.nct_id}`,
    status: p.status ?? "RECRUITING",
    conditions: p.conditions ?? [],
    interventions: [],
    phases: p.phases ?? [],
    locations: p.locations ?? [],
    min_age: p.min_age ?? null,
    max_age: p.max_age ?? null,
    sex: p.sex ?? "all",
    accepts_healthy_volunteers: p.accepts_healthy_volunteers ?? null,
    eligibility_text_raw: p.eligibility_text_raw ?? "",
    inclusion_text: p.inclusion_text ?? "",
    exclusion_text: p.exclusion_text ?? "",
  };
}

const facts = (over: Record<string, unknown> = {}) =>
  normalizePatientProfile(over as Parameters<typeof normalizePatientProfile>[0]);

function detFor(trial: TrialNormalized, ctml: CTMLDocument | null, patient: ReturnType<typeof facts>) {
  const criteria = extractBinaryCriteria(trial, ctml);
  return { criteria, det: evaluateDeterministicCriteria(trial.nct_id, criteria, patient) };
}

async function main() {
  console.log("Layered matcher unit tests\n");

  // 1. Age >= / <
  {
    const trial = makeTrial({ nct_id: "NCT_AGE", min_age: 18, max_age: 65 });
    const tooOld = detFor(trial, null, facts({ age: 70 })).det;
    check("age over max → hard exclusion", tooOld.hard_exclusions.some((h) => h.criterion_id === "age_max"));
    const inRange = detFor(trial, null, facts({ age: 40 })).det;
    check("age in range → no age hard exclusion", inRange.hard_exclusions.length === 0);
    const tooYoung = detFor(trial, null, facts({ age: 12 })).det;
    check("age under min → hard exclusion", tooYoung.hard_exclusions.some((h) => h.criterion_id === "age_min"));
  }

  // 2. Sex-restricted
  {
    const maleOnly = makeTrial({ nct_id: "NCT_MALE", sex: "male" });
    const female = detFor(maleOnly, null, facts({ sex: "female", conditions: ["x"] })).det;
    check("male-only + female patient → hard exclusion", female.hard_exclusions.some((h) => h.criterion_id === "sex"));
    const male = detFor(maleOnly, null, facts({ sex: "male", conditions: ["x"] })).det;
    check("male-only + male patient → no sex exclusion", male.hard_exclusions.length === 0);
  }

  // 3. Pregnancy exclusion
  {
    const trial = makeTrial({
      nct_id: "NCT_PREG",
      exclusion_text: "Exclusion Criteria: Pregnant or breastfeeding women are excluded.",
      eligibility_text_raw: "Pregnant or breastfeeding women are excluded.",
    });
    const pregnant = detFor(trial, null, facts({ pregnant: true, conditions: ["x"] })).det;
    check("pregnant patient → hard exclusion", pregnant.hard_exclusions.some((h) => h.criterion_id === "pregnancy"));
    const notPregnant = detFor(trial, null, facts({ pregnant: false, conditions: ["x"] })).det;
    check("not pregnant → no pregnancy exclusion", notPregnant.hard_exclusions.length === 0);
    const unknown = detFor(trial, null, facts({ conditions: ["x"] })).det;
    check("pregnancy unknown → NOT excluded (recall-first)", unknown.hard_exclusions.length === 0);
  }

  // 4. Healthy-volunteer mismatch
  {
    const trial = makeTrial({ nct_id: "NCT_HV", accepts_healthy_volunteers: false });
    const withCond = detFor(trial, null, facts({ conditions: ["asthma"] })).det;
    check("no-healthy-volunteers + patient has condition → not excluded", withCond.hard_exclusions.length === 0);
  }

  // 5. High-confidence condition match
  {
    const trial = makeTrial({ nct_id: "NCT_T2D", conditions: ["Type 2 Diabetes Mellitus"] });
    const { det } = detFor(trial, null, facts({ conditions: ["type 2 diabetes"] }));
    check("high-confidence condition → met", det.met_criteria.some((m) => m.criterion_id === "condition"));
  }

  // 6. Ambiguous condition does NOT hard-exclude
  {
    const trial = makeTrial({ nct_id: "NCT_AMB", conditions: ["Glioblastoma Multiforme"] });
    const { det } = detFor(trial, null, facts({ conditions: ["asthma"] }));
    check("ambiguous condition → no hard exclusion", det.hard_exclusions.every((h) => h.criterion_id !== "condition"));
  }

  // 7. Lab threshold + patient value → deterministic, NO LLM
  {
    const th = extractLabThreshold("Absolute neutrophil count (ANC) ≥ 1500/µL");
    check("ANC threshold parsed", th?.kind === "threshold" && th.analyte === "ANC" && th.operator === ">=" && th.value === 1500);
    check("ANC 1800 ≥ 1500 → met (arithmetic)", compareLab(th!, { ANC: 1800 }) === "met");
    check("ANC 900 ≥ 1500 → not_met (arithmetic)", compareLab(th!, { ANC: 900 }) === "not_met");
    check("ANC missing → unknown (arithmetic)", compareLab(th!, {}) === "unknown_patient_data");

    const ctml = makeCtml("NCT_LAB", [inc("inc_001", "ANC ≥ 1500/µL")], []);
    const trial = makeTrial({ nct_id: "NCT_LAB" });
    const { det } = detFor(trial, ctml, facts({ ANC: 1800, conditions: ["x"], labs: { ANC: 1800 } }));
    check("lab criterion resolved deterministically (not routed to LLM)",
      det.llm_required_criteria.every((c) => c.criterion_id !== "inc_001"));
    check("lab criterion counted as met", det.met_criteria.some((m) => m.criterion_id === "inc_001"));
  }

  // 8. Numberless "adequate organ function" → site-confirmed administrative (no LLM)
  {
    const ctml = makeCtml("NCT_NSL", [inc("inc_001", "Adequate hepatic function per institutional standards")], []);
    const trial = makeTrial({ nct_id: "NCT_NSL" });
    const { det, criteria } = detFor(trial, ctml, facts({ conditions: ["x"] }));
    check("numberless 'adequate function' → administrative", criteria.some((c) => c.criterion_id === "inc_001" && c.type === "administrative"));
    check("numberless 'adequate function' NOT routed to LLM", !det.llm_required_criteria.some((c) => c.criterion_id === "inc_001"));
    // A genuinely unparseable line still routes to the LLM.
    const ctml2 = makeCtml("NCT_NSL2", [inc("inc_x", "Concurrent use of a strong CYP3A4 inhibitor is not permitted")], []);
    const { det: det2 } = detFor(makeTrial({ nct_id: "NCT_NSL2" }), ctml2, facts({ conditions: ["x"] }));
    check("genuine 'other' residue still routed to LLM", det2.llm_required_criteria.some((c) => c.criterion_id === "inc_x"));
  }

  // 9. Prior-treatment criterion → now resolved deterministically (no LLM)
  {
    const ctml = makeCtml("NCT_PT", [inc("inc_001", "Patients must have received prior platinum-based chemotherapy")], []);
    const trial = makeTrial({ nct_id: "NCT_PT" });
    const { det, criteria } = detFor(trial, ctml, facts({ conditions: ["x"] }));
    check("prior-treatment typed", criteria.some((c) => c.criterion_id === "inc_001" && c.type === "prior_treatment"));
    check("prior-treatment NOT routed to LLM when patient has no tx data (unknown)",
      !det.llm_required_criteria.some((c) => c.criterion_id === "inc_001"));
    const withTx = detFor(trial, ctml, facts({ conditions: ["x"], prior_treatments: ["carboplatin"] })).det;
    check("prior-treatment met deterministically when patient had platinum",
      withTx.met_criteria.some((m) => m.criterion_id === "inc_001"));
  }

  // 10. Two trials, identical criterion text → ONE canonical, fanned to both
  {
    const sharedText = "Concurrent use of a strong CYP3A4 inhibitor is not permitted";
    const tA = makeTrial({ nct_id: "NCT_A" });
    const tB = makeTrial({ nct_id: "NCT_B" });
    const cA = makeCtml("NCT_A", [inc("inc_001", sharedText)], []);
    const cB = makeCtml("NCT_B", [inc("inc_007", `${sharedText}.`)], []); // trivial punctuation diff
    const dA = detFor(tA, cA, facts({ conditions: ["x"] })).det;
    const dB = detFor(tB, cB, facts({ conditions: ["x"] })).det;
    const items = [
      ...dA.llm_required_criteria.map((c) => ({ nct_id: "NCT_A", criterion: c })),
      ...dB.llm_required_criteria.map((c) => ({ nct_id: "NCT_B", criterion: c })),
    ];
    const set = buildCanonicalSet(items);
    check("identical criterion text normalizes equal",
      normalizeCriterionText(sharedText) === normalizeCriterionText(`${sharedText}.`));
    check("two trials → ONE canonical", set.canonicals.length === 1, `got ${set.canonicals.length}`);
    const ncts = new Set(set.edges.map((e) => e.nct_id));
    check("canonical fans to BOTH trials", ncts.has("NCT_A") && ncts.has("NCT_B") && set.edges.length === 2);
  }

  // 11. Full run returns parser + dedup + batch stats.
  // Two diabetes trials share a long prior-treatment criterion (both relevant to
  // the diabetes patient, so both survive and the shared criterion dedups). The
  // prostate-cancer male-only trial is excluded (sex AND condition mismatch).
  {
    const shared = "Patients must have received at least one prior line of metformin-based therapy and documented disease progression within the previous six months";
    const trials = [
      { trial: makeTrial({ nct_id: "NCT_1", min_age: 18, max_age: 80, conditions: ["type 2 diabetes"], eligibility_text_raw: `${shared}\nANC ≥ 1500` }),
        ctml: makeCtml("NCT_1", [inc("inc_001", shared), inc("inc_002", "ANC ≥ 1500")], []) },
      { trial: makeTrial({ nct_id: "NCT_2", min_age: 18, max_age: 80, conditions: ["type 2 diabetes"], eligibility_text_raw: shared }),
        ctml: makeCtml("NCT_2", [inc("inc_001", shared)], []) },
      { trial: makeTrial({ nct_id: "NCT_3", sex: "male", conditions: ["prostate cancer"] }),
        ctml: makeCtml("NCT_3", [], []) },
    ];
    const patient = facts({ age: 58, sex: "female", conditions: ["type 2 diabetes"], labs: { ANC: 1800 } });
    const out = await runLayeredPilot(trials, patient, { llm: false });
    const s = out.stats;
    check("stats: total_trials = 3", s.total_trials === 3);
    check("stats: NCT_3 (male-only + condition mismatch) hard-excluded", s.hard_excluded_nct_ids.includes("NCT_3"));
    check("stats: dedup collapses the shared criterion across 2 trials",
      s.criteria_routed_to_llm_before_dedup >= 2 && s.canonical_criteria_after_dedup < s.criteria_routed_to_llm_before_dedup,
      `before=${s.criteria_routed_to_llm_before_dedup} after=${s.canonical_criteria_after_dedup}`);
    check("stats: batch count is a small constant", s.llm_batches >= 1 && s.llm_batches <= 2);
    check("stats: token reduction is positive when criteria are shared", s.est_token_reduction_pct > 0 || s.est_full_context_tokens_total === 0);
    check("stats: explainability ok (every exclusion has source text)", s.explainability_ok === true);
    check("results: survivors ranked, excluded not present", out.results.every((r) => r.nct_id !== "NCT_3"));
    check("results: confidence in [0,1]", out.results.every((r) => r.confidence >= 0 && r.confidence <= 1));
    check("results: ranked condition-relevance first (non-increasing)",
      out.results.every((r, i) => i === 0 || out.results[i - 1].condition_relevance >= r.condition_relevance));
    check("results: user summaries use potential-match framing",
      out.results.every((r) => !/you qualify|you are eligible|guaranteed/i.test(r.user_facing_summary)));
  }

  // 12. Persistence mappers (pure, no DB) — for the 500k data layer
  {
    const labC = makeTrial({ nct_id: "NCT_P" });
    const ctml = makeCtml("NCT_P", [
      inc("inc_001", "ANC ≥ 1500/µL"),
      inc("inc_002", "Patients must have received prior platinum-based chemotherapy"),
    ], []);
    const criteria = extractBinaryCriteria(labC, ctml);
    const lab = criteria.find((c) => c.criterion_id === "inc_001")!;
    const priorTx = criteria.find((c) => c.criterion_id === "inc_002")!;

    check("requiresLlmReview: lab criterion is deterministic (false)", requiresLlmReview(lab) === false);
    check("requiresLlmReview: prior-treatment is routed (true)", requiresLlmReview(priorTx) === true);

    const row = criterionToCacheRow("NCT_P", "srchash123", priorTx);
    check("cache row carries nct_id + source_hash", row.nct_id === "NCT_P" && row.source_hash === "srchash123");
    check("cache row criterion fields map through",
      row.criterion_id === "inc_002" && row.criterion_type === "prior_treatment" && row.inclusion_or_exclusion === "inclusion");
    check("cache row requires_llm_review flag set", row.requires_llm_review === true && typeof row.llm_review_reason === "string");
    check("cache row null value serialized as null", criterionToCacheRow("NCT_P", "h", priorTx).value === null);

    // persistCanonicalBatch's in-memory collapse (the pure half) — two trials,
    // identical routed criterion → ONE distinct canonical, TWO map edges.
    const shared = "Patients must have received prior platinum-based chemotherapy";
    const mk = (id: string): BinaryCriterion => ({
      criterion_id: id, type: "prior_treatment", operator: "llm_review", value: null,
      source_text: shared, inclusion_or_exclusion: "inclusion", confidence: 0.5,
      parser: "ctml", hard_filter_allowed: false,
    });
    const set = buildCanonicalSet([
      { nct_id: "NCT_A", criterion: mk("inc_001") },
      { nct_id: "NCT_B", criterion: mk("inc_009") },
    ]);
    check("persist path: 2 trials → 1 canonical", set.canonicals.length === 1);
    check("persist path: 1 canonical → 2 map edges", set.edges.length === 2);
    check("persist path: canonical carries referenced_fact_fields",
      set.canonicals[0].referenced_fact_fields.includes("prior_treatments"));
  }

  // 13. Live app `public.trials` + `intake_responses` adapters (pure, no DB)
  {
    const appRow: AppTrialRow = {
      nct_id: "NCT12345678",
      title: "A Study of X",
      status: "Recruiting",
      condition: "Non-Small Cell Lung Cancer",
      phase: "Phase 2",
      age_min: 18,
      age_max: 75,
      gender: "Female",
      inclusion_criteria: ["Histologically confirmed NSCLC", "ANC ≥ 1500/µL"],
      exclusion_criteria: ["Pregnant or breastfeeding"],
      eligibility_criteria: null,
      criteria_text: null,
      location_city: "Boston",
      location_state: "MA",
      location_country: "USA",
      location_lat: 42.36,
      location_lng: -71.06,
    };
    const t = normalizeAppTrial(appRow);
    check("appTrial: nct_id/title/status map", t.nct_id === "NCT12345678" && t.status === "Recruiting");
    check("appTrial: int ages pass through (no parsing)", t.min_age === 18 && t.max_age === 75);
    check("appTrial: gender → sex", t.sex === "female");
    check("appTrial: condition → conditions[]", t.conditions.length === 1 && t.conditions[0] === "Non-Small Cell Lung Cancer");
    check("appTrial: inclusion/exclusion arrays joined", t.inclusion_text.includes("ANC") && t.exclusion_text.includes("Pregnant"));
    check("appTrial: location captured", t.locations.length === 1 && t.locations[0].city === "Boston" && t.locations[0].is_recruiting === true);

    // The normalized app trial must drive extraction (no CTML path).
    const det = evaluateDeterministicCriteria(t.nct_id, extractBinaryCriteria(t, null), facts({ age: 80, sex: "female", conditions: ["non-small cell lung cancer"] }));
    check("appTrial: age 80 > max 75 → hard exclusion", det.hard_exclusions.some((h) => h.criterion_id === "age_max"));

    const intake: IntakeRow = {
      age: 67,
      biological_sex: "Male",
      pregnancy_status: "Not pregnant",
      condition: "non-small cell lung cancer",
      severity: "IV",
      biomarkers: "EGFR positive, HER2 negative",
      prior_treatments_list: [{ name: "carboplatin" }, "pemetrexed"],
      medications: [{ name: "metoprolol" }, "atorvastatin"],
      comorbidity_flags: ["coronary artery disease"],
      other_conditions: [{ name: "gout" }],
      key_exclusions: ["active hepatitis B"],
      zip_code: "77030",
      travel_radius_miles: 100,
      remote_preference: true,
    };
    const pf = patientFactsFromIntake(intake);
    check("intake: age/sex map", pf.age === 67 && pf.sex === "male");
    check("intake: pregnancy_status 'Not pregnant' → false", pf.pregnant === false);
    check("intake: severity → condition_stage", pf.condition_stage === "IV");
    check("intake: biomarkers parsed", pf.biomarkers.EGFR === "positive" && pf.biomarkers.HER2 === "negative");
    check("intake: prior_treatments_list (jsonb objects+strings) coerced", pf.prior_treatments.includes("carboplatin") && pf.prior_treatments.includes("pemetrexed"));
    check("intake: current medications mapped", pf.medications.includes("metoprolol") && pf.medications.includes("atorvastatin"));
    check("intake: comorbidities = flags + other_conditions + key_exclusions",
      pf.comorbidities.includes("coronary artery disease") && pf.comorbidities.includes("gout") && pf.comorbidities.includes("active hepatitis B"));
    check("intake: zip + travel + remote pref", pf.zip === "77030" && pf.travel_radius_miles === 100 && pf.preferences.remote_visits_ok === true);
  }

  // 14. Exclusion-criterion polarity: a 'met' verdict on an EXCLUSION counts AGAINST.
  {
    const trial = makeTrial({ nct_id: "NCT_EXCL", conditions: ["type 2 diabetes"] });
    const ctml = makeCtml("NCT_EXCL", [], [exc("exc_001", "History of prior organ transplant")]);
    const { det } = detFor(trial, ctml, facts({ conditions: ["type 2 diabetes"] }));
    check("exclusion criterion routed to LLM", det.llm_required_criteria.some((c) => c.criterion_id === "exc_001" && c.inclusion_or_exclusion === "exclusion"));

    const metV: FannedVerdict = { status: "met", explanation: "patient had a transplant", missing_information: [], confidence: 0.9, needs_review: false };
    const resMet = assembleMatchResult(trial, det, new Map([["exc_001", metV]]), facts({ conditions: ["type 2 diabetes"] }));
    check("exclusion 'met' NOT counted as a matched criterion", !resMet.matched_criteria.some((c) => c.criterion_id === "exc_001"));
    check("exclusion 'met' recorded as exclusion_met (negative)", resMet.open_criteria.some((c) => c.criterion_id === "exc_001" && c.status === "exclusion_met"));

    const notMetV: FannedVerdict = { status: "not_met", explanation: "no transplant", missing_information: [], confidence: 0.9, needs_review: false };
    const resClear = assembleMatchResult(trial, det, new Map([["exc_001", notMetV]]), facts({ conditions: ["type 2 diabetes"] }));
    check("exclusion 'not_met' clears → counts as matched", resClear.matched_criteria.some((c) => c.criterion_id === "exc_001"));

    // needs_clinical_review only on a genuine parse failure (needs_review flag).
    const reviewV: FannedVerdict = { status: "unknown_patient_data", explanation: "unparseable", missing_information: [], confidence: 0, needs_review: true };
    const resReview = assembleMatchResult(trial, det, new Map([["exc_001", reviewV]]), facts({ conditions: ["type 2 diabetes"] }));
    check("needs_review flag → needs_clinical_review tier", resReview.trial_level_result === "needs_clinical_review");
  }

  // 15. Wider deterministic coverage — resolve before the LLM.
  {
    const trial = makeTrial({ nct_id: "NCT_COV" });
    const ctml = makeCtml("NCT_COV", [
      inc("inc_001", "Patients aged 19 years or older"),
      inc("inc_002", "ECOG performance status 0-1"),
      inc("inc_003", "LVEF ≥ 50%"),
      inc("inc_004", "Able to provide written informed consent"),
      inc("inc_005", "Concurrent use of a strong CYP3A4 inhibitor is not permitted"),
    ], []);
    const criteria = extractBinaryCriteria(trial, ctml);
    const byId = new Map(criteria.map((c) => [c.criterion_id, c]));
    check("text age resolved deterministically (not llm_review)", byId.get("inc_001")?.type === "age" && byId.get("inc_001")?.operator !== "llm_review");
    check("ECOG range typed as lab_threshold", byId.get("inc_002")?.type === "lab_threshold");
    check("LVEF threshold typed as lab_threshold", byId.get("inc_003")?.type === "lab_threshold");
    check("informed consent → administrative", byId.get("inc_004")?.type === "administrative");
    check("clinical residue still routed to LLM", byId.get("inc_005")?.operator === "llm_review");

    const { det } = detFor(trial, ctml, facts({ age: 40, labs: { ECOG: 1, LVEF: 60 } }));
    const routed = new Set(det.llm_required_criteria.map((c) => c.criterion_id));
    check("age/ECOG/LVEF/admin NOT routed to LLM", !routed.has("inc_001") && !routed.has("inc_002") && !routed.has("inc_003") && !routed.has("inc_004"));
    check("ECOG 1 within 0-1 → met", det.met_criteria.some((m) => m.criterion_id === "inc_002"));
    check("LVEF 60 ≥ 50 → met", det.met_criteria.some((m) => m.criterion_id === "inc_003"));
    check("only the clinical residue is routed", routed.has("inc_005") && routed.size === 1);

    // ULN-relative parses but resolves to unknown deterministically (no LLM).
    const uln = extractLabThreshold("AST ≤ 2.5 x ULN");
    check("ULN-relative parsed as uln kind", uln?.kind === "uln");
    check("ULN compare → unknown (not computable)", compareLab(uln!, { AST: 20 }) === "unknown_patient_data");
  }

  // 16. Residue fixes: per-criterion review, batch cap, confidence penalty.
  {
    const resp = JSON.stringify({ verdicts: [{ canonical_id: "a", status: "met", explanation: "", missing_information: [], confidence: 0.9 }] });
    const { output, reviewIds } = parseLlmBatchOutput(resp, ["a", "b"]);
    check("parseLlmBatchOutput flags ONLY the omitted id", reviewIds.length === 1 && reviewIds[0] === "b");
    check("parseLlmBatchOutput fills omitted verdict", output.verdicts.length === 2);

    const mkCanon = (i: number): CanonicalCriterion => ({
      canonical_id: `c${i}`, criteria_version: "v0.2", canonical_hash: `h${i}`,
      normalized_text: `criterion number ${i}`, raw_exemplar_text: `c${i}`, criterion_type: "other", referenced_fact_fields: [],
      hard_filter_allowed: false, inclusion_or_exclusion: "inclusion",
    });
    const bats = batchCanonicals({}, Array.from({ length: 20 }, (_, i) => mkCanon(i)), 100000, 5);
    check("batchCanonicals respects maxPerBatch", bats.length >= 4 && bats.every((b) => b.length <= 5));

    const t = makeTrial({ nct_id: "NCT_CONF", conditions: ["type 2 diabetes"] });
    const c = makeCtml("NCT_CONF", [inc("inc_001", "Must have received prior insulin-based therapy")], []);
    const { det } = detFor(t, c, facts({ conditions: ["type 2 diabetes"] }));
    const metV: FannedVerdict = { status: "met", explanation: "", missing_information: [], confidence: 0.9, needs_review: false };
    const notV: FannedVerdict = { status: "not_met", explanation: "", missing_information: [], confidence: 0.9, needs_review: false };
    const rMet = assembleMatchResult(t, det, new Map([["inc_001", metV]]), facts({ conditions: ["type 2 diabetes"] }));
    const rNot = assembleMatchResult(t, det, new Map([["inc_001", notV]]), facts({ conditions: ["type 2 diabetes"] }));
    check("decisive not_met lowers confidence vs met", rNot.confidence < rMet.confidence);
  }

  // 17. Retrieval pre-filter (candidates).
  {
    const p = facts({ age: 50, sex: "female", conditions: ["type 2 diabetes"] });
    check("candidate: recruiting on-condition in-range → kept",
      isCandidate(makeTrial({ nct_id: "C1", status: "Recruiting", conditions: ["type 2 diabetes"], min_age: 18, max_age: 80 }), p));
    check("candidate: confident off-condition → dropped",
      !isCandidate(makeTrial({ nct_id: "C2", status: "Recruiting", conditions: ["breast cancer"] }), p));
    check("candidate: male-only for female → dropped",
      !isCandidate(makeTrial({ nct_id: "C3", status: "Recruiting", sex: "male", conditions: ["type 2 diabetes"] }), p));
    check("candidate: below min age → dropped",
      !isCandidate(makeTrial({ nct_id: "C4", status: "Recruiting", min_age: 65, conditions: ["type 2 diabetes"] }), p));
    check("candidate: not recruiting → dropped",
      !isCandidate(makeTrial({ nct_id: "C5", status: "Completed", conditions: ["type 2 diabetes"] }), p));
    check("candidate: unresolved trial condition → kept (recall-first)",
      isCandidate(makeTrial({ nct_id: "C6", status: "Recruiting", conditions: ["Some Rare Registry"] }), p));
  }

  // 18. Geo distance + 0–100 score + tiers + structured explanation.
  {
    check("haversine Boston↔NYC ≈ 190 mi", Math.abs(haversineMiles(42.36, -71.06, 40.71, -74.01) - 190) < 15);

    const t = makeTrial({
      nct_id: "NCT_SCORE", status: "Recruiting", conditions: ["type 2 diabetes"], min_age: 18, max_age: 80,
      locations: [{ facility_name: null, city: "NYC", state: "NY", country: "USA", zip: null, lat: 40.71, lng: -74.01, is_recruiting: true }],
    });
    const p = facts({ age: 50, sex: "female", conditions: ["type 2 diabetes"], location: { lat: 42.36, lng: -71.06 }, travel_radius_miles: 100 });
    const det = evaluateDeterministicCriteria(t.nct_id, extractBinaryCriteria(t, null), p);
    const res = assembleMatchResult(t, det, new Map(), p);
    check("score_100 in [0,100]", res.score_100 >= 0 && res.score_100 <= 100);
    check("tier + label set", ["strong", "possible", "needs_info", "unlikely"].includes(res.tier) && res.tier_label.length > 0);
    check("distance computed from lat/lng (~190 mi)", res.distance_miles != null && Math.abs(res.distance_miles - 190) < 15);
    check("why_fit populated for matched condition", res.explanation.why_fit.length >= 1);
    check("matched criterion carries confidence band", res.matched_criteria.every((c) => c.confidence_band !== undefined));

    // Excluded trial → score 0, unlikely tier.
    const tEx = makeTrial({ nct_id: "NCT_EX", status: "Recruiting", sex: "male", conditions: ["type 2 diabetes"] });
    const detEx = evaluateDeterministicCriteria(tEx.nct_id, extractBinaryCriteria(tEx, null), p);
    const resEx = assembleMatchResult(tEx, detEx, new Map(), p);
    check("excluded trial → score 0, unlikely", resEx.trial_level_result === "excluded" && resEx.score_100 === 0 && resEx.tier === "unlikely");
  }

  // 19. Cost/speed: parallel batch dispatch + verdict cache hit/miss.
  {
    const order: number[] = [];
    const out = await runBatchesParallel([10, 20, 30, 40, 50], async (x) => { order.push(x); return x * 2; }, 2);
    check("runBatchesParallel maps results in input order", JSON.stringify(out) === JSON.stringify([20, 40, 60, 80, 100]));
    check("runBatchesParallel runs every item", order.length === 5);

    const vc = new VerdictCache();
    const miss = vc.get("c1", "h1");
    vc.set("c1", "h1", { canonical_id: "c1", patient_facts_hash: "h1", status: "met", explanation: "", missing_information: [], confidence: 0.9 });
    check("verdict cache: miss then hit", miss === undefined && vc.has("c1", "h1") && vc.get("c1", "h1")?.status === "met");
    check("verdict cache: different facts hash → miss", !vc.has("c1", "h2"));
  }

  // 20. Adaptive secondary intake — prioritizer, question bank, sim, pricing.
  {
    const bc = (over: Partial<BinaryCriterion> & { criterion_id: string; type: BinaryCriterion["type"]; source_text: string }): BinaryCriterion => ({
      operator: "llm_review", value: null, inclusion_or_exclusion: "inclusion", confidence: 0.8, parser: "regex", hard_filter_allowed: false, ...over,
    });

    // Granular biomarker key from biomarkers={}.
    const her2Set = buildCanonicalSet([{ nct_id: "T1", criterion: bc({ criterion_id: "c1", type: "biomarker", source_text: "Patient must be HER2-negative to enroll" }) }]);
    const her2Cands = prioritizeMissingFacts(her2Set, facts({ conditions: ["breast cancer"] }));
    check("adaptive: HER2 biomarker criterion → fact_key biomarker:HER2", her2Cands.some((c) => c.fact_key === "biomarker:HER2"));

    // Granular lab key from labs={}.
    const ecogSet = buildCanonicalSet([{ nct_id: "T1", criterion: bc({ criterion_id: "c1", type: "lab_threshold", source_text: "ECOG performance status 0-1" }) }]);
    const ecogCands = prioritizeMissingFacts(ecogSet, facts({ conditions: ["breast cancer"] }));
    check("adaptive: ECOG lab criterion → fact_key lab:ECOG", ecogCands.some((c) => c.fact_key === "lab:ECOG"));

    // eGFR (kidney) must NOT be read as the EGFR oncogene biomarker.
    const egfrSet = buildCanonicalSet([{ nct_id: "T1", criterion: bc({ criterion_id: "c1", type: "lab_threshold", source_text: "eGFR < 30 mL/min/1.73m2" }) }]);
    const egfrCands = prioritizeMissingFacts(egfrSet, facts({ conditions: ["hypertension"] }));
    check("adaptive: kidney eGFR → lab:eGFR, not biomarker:EGFR",
      egfrCands.some((c) => c.fact_key === "lab:eGFR") && !egfrCands.some((c) => c.fact_key === "biomarker:EGFR"));

    // isFactMissing granularity.
    check("adaptive: biomarker:HER2 missing when biomarkers empty", isFactMissing("biomarker:HER2", facts({})));
    check("adaptive: biomarker:HER2 present when set", !isFactMissing("biomarker:HER2", facts({ biomarkers: { HER2: "negative" } })));

    // Frequency × gating ranking: a hard-filter fact across 3 trials outranks a rare non-gating one.
    const freqSet = buildCanonicalSet([
      { nct_id: "A", criterion: bc({ criterion_id: "k1", type: "biomarker", source_text: "HER2 status required", inclusion_or_exclusion: "exclusion", hard_filter_allowed: true }) },
      { nct_id: "B", criterion: bc({ criterion_id: "k1", type: "biomarker", source_text: "HER2 status required", inclusion_or_exclusion: "exclusion", hard_filter_allowed: true }) },
      { nct_id: "C", criterion: bc({ criterion_id: "k1", type: "biomarker", source_text: "HER2 status required", inclusion_or_exclusion: "exclusion", hard_filter_allowed: true }) },
      { nct_id: "D", criterion: bc({ criterion_id: "k2", type: "biomarker", source_text: "PIK3CA mutation present" }) },
    ]);
    const ranked = prioritizeMissingFacts(freqSet, facts({ conditions: ["breast cancer"] }));
    const her2Idx = ranked.findIndex((c) => c.fact_key === "biomarker:HER2");
    const pik3Idx = ranked.findIndex((c) => c.fact_key === "biomarker:PIK3CA");
    check("adaptive: high-frequency hard-filter fact outranks rare non-gating", her2Idx >= 0 && pik3Idx >= 0 && her2Idx < pik3Idx);

    // generateSecondaryForm: cap + dedupe by mapsTo, skip zero-priority.
    const mk = (fact_key: string, score: number): MissingFactCandidate => ({ fact_key, criterion_type: "biomarker", affected_trial_count: 1, hard_filter_count: 0, answerability: 0.95, burden: 1, priority_score: score, sample_criteria: [] });
    const dupForm = generateSecondaryForm([mk("biomarker:HER2", 5), mk("biomarker:HER2", 4), mk("biomarker:ER", 3)], 12);
    check("adaptive: form dedupes duplicate write-path (one HER2 question)", dupForm.filter((q) => q.mapsTo === "biomarkers.HER2").length === 1);
    const capForm = generateSecondaryForm(["HER2", "ER", "PR", "EGFR", "BRCA", "PIK3CA"].map((b, i) => mk(`biomarker:${b}`, 6 - i)), 3);
    check("adaptive: form caps at max", capForm.length === 3);
    const zeroForm = generateSecondaryForm([mk("biomarker:HER2", 0)], 12);
    check("adaptive: form skips zero-priority facts", zeroForm.length === 0);

    // toGenericProfile strips structured specifics, preserves demographics/condition/stage.
    const full = facts({ age: 48, sex: "female", conditions: ["breast cancer"], condition_stage: "II", biomarkers: { HER2: "negative" }, labs: { ECOG: 0 }, prior_treatments: ["doxorubicin"] });
    const generic = toGenericProfile(full);
    check("adaptive: generic strips biomarkers/labs/prior_treatments",
      Object.keys(generic.biomarkers).length === 0 && Object.keys(generic.labs).length === 0 && generic.prior_treatments.length === 0);
    check("adaptive: generic preserves age/conditions/stage",
      generic.age === 48 && generic.conditions[0] === "breast cancer" && generic.condition_stage === "II");

    // applyAnswers raises deterministic resolution: ECOG lab goes unknown → met.
    const ecogTrial = makeTrial({ nct_id: "NCT_ECOG", conditions: ["breast cancer"] });
    const ecogCrit = extractBinaryCriteria(ecogTrial, makeCtml("NCT_ECOG", [inc("inc_e", "ECOG performance status 0-1")], []));
    const before = evaluateDeterministicCriteria("NCT_ECOG", ecogCrit, facts({ conditions: ["breast cancer"] }));
    const stage2 = applyAnswers(facts({ conditions: ["breast cancer"] }), [{ ...generateSecondaryForm([mk("lab:ECOG", 5)], 1)[0] }], full);
    const after = evaluateDeterministicCriteria("NCT_ECOG", ecogCrit, stage2);
    const wasUnknown = before.unknown_criteria.some((c) => c.criterion_id === "inc_e");
    const nowMet = after.met_criteria.some((c) => c.criterion_id === "inc_e");
    check("adaptive: answering ECOG resolves an unknown criterion to met", wasUnknown && nowMet);

    // applyAnswersToFacts (live): normalize answers onto facts that the matcher reads.
    const base = facts({ conditions: ["breast cancer"] });
    const bioApplied = applyAnswersToFacts(base, [{ mapsTo: "biomarkers.HER2", answer_type: "single", value: "Negative" }]);
    check("questions: biomarker 'Negative' → biomarkers.HER2 = negative", bioApplied.biomarkers.HER2 === "negative");
    check("questions: original facts not mutated", base.biomarkers.HER2 === undefined);
    const unsureApplied = applyAnswersToFacts(base, [{ mapsTo: "biomarkers.HER2", answer_type: "single", value: "Not sure" }]);
    check("questions: 'Not sure' leaves biomarker missing", unsureApplied.biomarkers.HER2 === undefined);
    const ecogApplied = applyAnswersToFacts(base, [{ mapsTo: "labs.ECOG", answer_type: "single", value: "2 — Up and about more than half the day, no work" }]);
    check("questions: ECOG option text → labs.ECOG = 2", ecogApplied.labs.ECOG === 2);
    const txApplied = applyAnswersToFacts(base, [{ mapsTo: "prior_treatments[]", answer_type: "yesno", value: "Yes", store_term: "palbociclib" }]);
    check("questions: treatment 'Yes' pushes store_term", txApplied.prior_treatments.includes("palbociclib"));
    const txNo = applyAnswersToFacts(base, [{ mapsTo: "prior_treatments[]", answer_type: "yesno", value: "No", store_term: "palbociclib" }]);
    check("questions: treatment 'No' pushes nothing", txNo.prior_treatments.length === 0);
    const stageApplied = applyAnswersToFacts(base, [{ mapsTo: "condition_stage", answer_type: "single", value: "Yes — metastatic / spread to other organs" }]);
    check("questions: stage option → condition_stage = metastatic", stageApplied.condition_stage === "metastatic");

    // retrievalRelevance (Phase 3a): the trial TITLE recovers relevance when the
    // condition field is generic; exclusion-style noise + confident mismatch stay safe.
    check("retrieval: exact concept match (condition field) → 1",
      retrievalRelevance(["breast cancer"], ["Breast Cancer"], "any title") === 1);
    check("retrieval: generic condition + disease in title → recovered (synonym)",
      retrievalRelevance(["lung cancer"], ["Solid Tumor"], "A Study of Osimertinib in NSCLC") >= 0.9);
    check("retrieval: generic condition + token in title → recovered (>=0.7)",
      retrievalRelevance(["lung cancer"], ["Solid Tumor"], "Immunotherapy for advanced lung tumors") >= 0.7);
    check("retrieval: unrelated title → no relevance",
      retrievalRelevance(["lung cancer"], ["Solid Tumor"], "A trial of kidney function in donors") === 0);
    check("retrieval: confident condition mismatch caps incidental title mention",
      retrievalRelevance(["lung cancer"], ["Type 2 Diabetes"], "Lung function changes in diabetics") <= 0.5);

    // Deterministic clinical evaluators (Phase: widen deterministic extraction).
    const bioInc = bc({ criterion_id: "b1", type: "biomarker", source_text: "Patients must have HER2-positive disease", inclusion_or_exclusion: "inclusion" });
    check("det: biomarker inclusion met when patient matches required polarity",
      evaluateCriterion(bioInc, facts({ biomarkers: { HER2: "positive" } })) === "met");
    check("det: biomarker inclusion not_met on opposite polarity",
      evaluateCriterion(bioInc, facts({ biomarkers: { HER2: "negative" } })) === "not_met");
    check("det: biomarker unknown when patient lacks the marker (no LLM)",
      evaluateCriterion(bioInc, facts({})) === "unknown_patient_data");
    const bioExc = bc({ criterion_id: "b2", type: "biomarker", source_text: "Exclude patients with EGFR mutation (T790M)", inclusion_or_exclusion: "exclusion" });
    check("det: biomarker exclusion → met when patient does NOT have it",
      evaluateCriterion(bioExc, facts({ biomarkers: { EGFR: "negative" } })) === "met");
    check("det: ambiguous biomarker (two markers) → LLM",
      evaluateCriterion(bc({ criterion_id: "b3", type: "biomarker", source_text: "ER-positive and HER2-negative" }), facts({ biomarkers: { ER: "positive", HER2: "negative" } })) === "requires_llm_review");

    const stageInc = bc({ criterion_id: "s1", type: "stage", source_text: "Metastatic disease required", inclusion_or_exclusion: "inclusion" });
    check("det: stage met when patient stage matches band",
      evaluateCriterion(stageInc, facts({ condition_stage: "metastatic" })) === "met");
    check("det: stage extreme mismatch (early vs metastatic) → not_met",
      evaluateCriterion(stageInc, facts({ condition_stage: "early stage" })) === "not_met");
    check("det: stage range ambiguity stays unknown (no false miss)",
      evaluateCriterion(bc({ criterion_id: "s2", type: "stage", source_text: "Stage III disease", inclusion_or_exclusion: "inclusion" }), facts({ condition_stage: "metastatic" })) === "unknown_patient_data");

    const txInc = bc({ criterion_id: "t1", type: "prior_treatment", source_text: "Must have received prior platinum chemotherapy", inclusion_or_exclusion: "inclusion" });
    check("det: prior-tx inclusion met when patient had the class",
      evaluateCriterion(txInc, facts({ prior_treatments: ["carboplatin"] })) === "met");
    check("det: prior-tx inclusion not_met when patient had other tx but not this class",
      evaluateCriterion(txInc, facts({ prior_treatments: ["tamoxifen"] })) === "not_met");
    check("det: prior-tx unknown when no treatments provided at all",
      evaluateCriterion(txInc, facts({})) === "unknown_patient_data");
    const txExc = bc({ criterion_id: "t2", type: "prior_treatment", source_text: "Previously received a CDK4/6 inhibitor such as palbociclib", inclusion_or_exclusion: "exclusion" });
    check("det: prior-tx exclusion → not_met (excluded) when patient had it",
      evaluateCriterion(txExc, facts({ prior_treatments: ["palbociclib"] })) === "not_met");

    // Per-match budget caps.
    const canon = (id: string): CanonicalCriterion => ({
      canonical_id: id, criteria_version: "v0.2", canonical_hash: `h_${id}`, normalized_text: id,
      raw_exemplar_text: id, criterion_type: "other", referenced_fact_fields: [], hard_filter_allowed: false, inclusion_or_exclusion: "inclusion",
    });
    const cs = ["a", "b", "c", "d"].map(canon);
    const es = [
      { canonical_id: "a", nct_id: "T1", trial_criterion_id: "x" },
      { canonical_id: "a", nct_id: "T2", trial_criterion_id: "y" }, // a gates 2 trials
      { canonical_id: "b", nct_id: "T1", trial_criterion_id: "z" }, // b gates 1
    ];
    const under = selectCanonicalsWithinBudget(cs, es, 10);
    check("budget: under cap keeps all, not capped", under.kept.length === 4 && !under.capped && under.dropped === 0);
    const over = selectCanonicalsWithinBudget(cs, es, 2);
    check("budget: over cap drops the rest", over.kept.length === 2 && over.capped && over.dropped === 2);
    check("budget: keeps the highest-impact canonical (most trials)", over.kept[0].canonical_id === "a");
    check("budget: cheaper model allows more canonicals for the same $",
      maxCanonicalsForCost(0.1, "claude-haiku-4-5") > maxCanonicalsForCost(0.1, "claude-sonnet-4-6"));
    check("budget: effective cap is the min of count and cost caps",
      effectiveCanonicalCap({ maxLlmCanonicals: 50, maxCostUsd: 1000 }, "claude-sonnet-4-6") === 50);

    // Site-confirmed / documentary residue → administrative (no LLM).
    const siteTrial = makeTrial({ nct_id: "NCT_SITE" });
    const siteCtml = makeCtml("NCT_SITE", [
      inc("inc_md", "Patients must have measurable disease per RECIST 1.1"),
      inc("inc_bx", "Histologically confirmed diagnosis"),
    ], [exc("exc_allergy", "Known hypersensitivity to the study drug")]);
    const siteCrit = extractBinaryCriteria(siteTrial, siteCtml);
    const siteById = new Map(siteCrit.map((c) => [c.criterion_id, c.type]));
    check("site: measurable disease → administrative", siteById.get("inc_md") === "administrative");
    check("site: histology confirmation → administrative", siteById.get("inc_bx") === "administrative");
    check("site: study-drug allergy → administrative", siteById.get("exc_allergy") === "administrative");
    const siteDet = evaluateDeterministicCriteria("NCT_SITE", siteCrit, facts({ conditions: ["x"] }));
    check("site: none of the site-confirmed lines routed to LLM",
      !["inc_md", "inc_bx", "exc_allergy"].some((id) => siteDet.llm_required_criteria.some((c) => c.criterion_id === id)));

    // Comorbidity exclusions → resolved against disclosed comorbidities (no LLM).
    const comoTrial = makeTrial({ nct_id: "NCT_COMO" });
    const comoCtml = makeCtml("NCT_COMO", [], [exc("exc_hiv", "Patients with known HIV infection are excluded")]);
    const comoCrit = extractBinaryCriteria(comoTrial, comoCtml);
    check("comorbidity: HIV exclusion typed comorbidity", comoCrit.some((c) => c.criterion_id === "exc_hiv" && c.type === "comorbidity"));
    const hivPos = evaluateDeterministicCriteria("NCT_COMO", comoCrit, facts({ conditions: ["x"], comorbidities: ["HIV"] }));
    check("comorbidity: patient with HIV → soft not_met (not LLM)",
      !hivPos.llm_required_criteria.some((c) => c.criterion_id === "exc_hiv") && hivPos.unknown_criteria.some((u) => u.criterion_id === "exc_hiv" && u.status === "not_met"));
    const comoOther = evaluateDeterministicCriteria("NCT_COMO", comoCrit, facts({ conditions: ["x"], comorbidities: ["hypertension"] }));
    check("comorbidity: patient discloses others but not HIV → met", comoOther.met_criteria.some((m) => m.criterion_id === "exc_hiv"));
    const comoNone = evaluateDeterministicCriteria("NCT_COMO", comoCrit, facts({ conditions: ["x"] }));
    check("comorbidity: no disclosed comorbidities → unknown (no LLM)",
      !comoNone.llm_required_criteria.some((c) => c.criterion_id === "exc_hiv") && comoNone.unknown_criteria.some((u) => u.criterion_id === "exc_hiv"));

    // Pricing: monotonic + haiku < sonnet < opus for equal usage.
    const u = (input: number): LlmUsage => ({ input_tokens: input, output_tokens: 500, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 });
    check("pricing: cost monotonic in input tokens", estimateCost(u(2000), "claude-haiku-4-5") > estimateCost(u(1000), "claude-haiku-4-5"));
    check("pricing: haiku < sonnet < opus for equal usage",
      estimateCost(u(1000), "claude-haiku-4-5") < estimateCost(u(1000), "claude-sonnet-4-6") &&
      estimateCost(u(1000), "claude-sonnet-4-6") < estimateCost(u(1000), "claude-opus-4-8"));
    check("pricing: cache read cheaper than fresh input",
      estimateCost({ input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 1000, cache_creation_input_tokens: 0 }, "claude-sonnet-4-6") <
      estimateCost({ input_tokens: 1000, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }, "claude-sonnet-4-6"));
  }

  console.log(`\n────────────────────────────`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
