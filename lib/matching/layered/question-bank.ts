/**
 * Adaptive secondary-intake question bank (the in-code `criterion_question_map`).
 *
 * Maps a granular missing-fact key (e.g. "biomarker:HER2", "lab:ECOG",
 * "treatment:CDK4_6") to a patient-friendly, structured question. The prioritizer
 * (adaptive.ts) decides WHICH facts to ask about; this bank decides HOW to ask —
 * deterministic answer shapes so the answer flows back into structured
 * PatientFacts and resolves criteria without the LLM.
 *
 * v1 is a curated static map (no DB). `mapsTo` is the PatientFacts write path the
 * harness/UI uses to apply an answer: "biomarkers.HER2" | "labs.ECOG" |
 * "prior_treatments[]" | "condition_stage" | "pregnant" | "comorbidities[]".
 */

import type { MissingFactCandidate } from "./adaptive";

export type AnswerType = "single" | "yesno" | "number" | "text";

export interface BankEntry {
  question: string;
  answer_type: AnswerType;
  options?: string[];
  lay_explanation: string;
  mapsTo: string;
  burden: "low" | "medium" | "high";
  topic: "biomarkers" | "performance" | "labs" | "treatment history" | "disease" | "general";
  /** For list write-paths (`prior_treatments[]`, `comorbidities[]`), the term to
   *  append when the patient answers "Yes" (chosen to match the deterministic
   *  matcher's class patterns so the fact actually resolves). */
  store_term?: string;
}

/** Lower burden = cheaper to ask. Drives the prioritizer's `÷ burden` term. */
export const BURDEN_WEIGHT: Record<BankEntry["burden"], number> = { low: 1, medium: 2, high: 4 };
/** Higher = patient more likely to be able to answer. Drives the `× answerability` term. */
export const ANSWERABILITY: Record<BankEntry["burden"], number> = { low: 0.95, medium: 0.7, high: 0.4 };

const POS_NEG_UNSURE = ["Positive", "Negative", "Not sure", "I don't have this result"];

function biomarkerEntry(key: string, label: string): BankEntry {
  return {
    question: `Do you know your ${label} result?`,
    answer_type: "single",
    options: POS_NEG_UNSURE,
    lay_explanation: `Some trials only enroll patients with a specific ${label} status because the treatment targets that pathway.`,
    mapsTo: `biomarkers.${key}`,
    burden: "low",
    topic: "biomarkers",
  };
}

function priorTreatmentEntry(label: string, examples: string): BankEntry {
  // store_term = a representative drug from the examples, which the matcher's
  // treatment-class patterns match — so a "Yes" actually resolves the fact.
  const storeTerm = (examples.split(",")[0] || label).trim();
  return {
    question: `Have you previously received ${label}${examples ? ` (such as ${examples})` : ""}?`,
    answer_type: "yesno",
    options: ["Yes", "No", "Not sure"],
    lay_explanation: `Many trials require — or exclude — patients based on whether they've already had ${label}.`,
    mapsTo: "prior_treatments[]",
    burden: "low",
    topic: "treatment history",
    store_term: storeTerm,
  };
}

function labNumberEntry(key: string, label: string, explanation: string): BankEntry {
  return {
    question: `What is your most recent ${label} value?`,
    answer_type: "number",
    lay_explanation: explanation,
    mapsTo: `labs.${key}`,
    burden: "medium",
    topic: "labs",
  };
}

function comorbidityEntry(key: string, label: string): BankEntry {
  return {
    question: `Have you been diagnosed with ${label}?`,
    answer_type: "yesno",
    options: ["Yes", "No", "Not sure"],
    lay_explanation: `Some trials exclude patients with ${label} for safety reasons.`,
    mapsTo: "comorbidities[]",
    burden: "low",
    topic: "disease",
    store_term: label,
  };
}

export const QUESTION_BANK: Record<string, BankEntry> = {
  // ---- Biomarkers (low burden, often known from a pathology report) ----
  "biomarker:HER2": biomarkerEntry("HER2", "HER2"),
  "biomarker:ER": biomarkerEntry("ER", "estrogen receptor (ER)"),
  "biomarker:PR": biomarkerEntry("PR", "progesterone receptor (PR)"),
  "biomarker:EGFR": biomarkerEntry("EGFR", "EGFR mutation"),
  "biomarker:BRCA": biomarkerEntry("BRCA", "BRCA mutation"),
  "biomarker:PIK3CA": biomarkerEntry("PIK3CA", "PIK3CA mutation"),
  "biomarker:PDL1": biomarkerEntry("PDL1", "PD-L1"),
  "biomarker:ALK": biomarkerEntry("ALK", "ALK rearrangement"),
  "biomarker:BRAF": biomarkerEntry("BRAF", "BRAF mutation"),
  "biomarker:KRAS": biomarkerEntry("KRAS", "KRAS mutation"),
  "biomarker:VHL": biomarkerEntry("VHL", "VHL gene mutation"),

  // ---- Performance status & cardiac (single-pick / number) ----
  "lab:ECOG": {
    question: "How active are you in daily life right now?",
    answer_type: "single",
    options: [
      "0 — Fully active",
      "1 — Limited strenuous activity, able to do light work",
      "2 — Up and about more than half the day, no work",
      "3 — Limited self-care",
      "4 — Completely disabled",
      "Not sure",
    ],
    lay_explanation: "Trials use a 0–4 performance-status scale to gauge how the treatment may be tolerated.",
    mapsTo: "labs.ECOG",
    burden: "low",
    topic: "performance",
  },
  "lab:LVEF": labNumberEntry("LVEF", "heart pumping function (LVEF, %)", "Some trials require a recent echocardiogram showing adequate heart function."),

  // ---- Labs (medium burden — needs a recent result) ----
  "lab:eGFR": labNumberEntry("eGFR", "kidney function (eGFR)", "Kidney function affects whether a study drug can be cleared safely."),
  "lab:creatinine_clearance": labNumberEntry("creatinine_clearance", "creatinine clearance", "Kidney function affects whether a study drug can be cleared safely."),
  "lab:HbA1c": labNumberEntry("HbA1c", "HbA1c (%)", "Blood-sugar control can be an inclusion or exclusion factor."),
  "lab:systolic_bp": labNumberEntry("systolic_bp", "systolic blood pressure (top number)", "Blood-pressure trials gate on your most recent reading."),
  "lab:ANC": labNumberEntry("ANC", "absolute neutrophil count (ANC)", "Blood-count thresholds determine whether chemotherapy-style treatments are safe."),
  "lab:platelets": labNumberEntry("platelets", "platelet count", "Blood-count thresholds determine whether some treatments are safe."),

  // ---- Treatment history (low burden, yes/no) ----
  "treatment:CDK4_6": priorTreatmentEntry("a CDK4/6 inhibitor", "palbociclib, ribociclib, abemaciclib"),
  "treatment:trastuzumab": priorTreatmentEntry("trastuzumab", "Herceptin"),
  "treatment:EGFR_TKI": priorTreatmentEntry("an EGFR-targeted pill", "osimertinib, erlotinib, gefitinib"),
  "treatment:platinum": priorTreatmentEntry("platinum chemotherapy", "carboplatin, cisplatin"),
  "treatment:anthracycline": priorTreatmentEntry("an anthracycline", "doxorubicin, epirubicin"),
  "treatment:taxane": priorTreatmentEntry("a taxane", "paclitaxel, docetaxel"),

  // ---- Disease detail ----
  condition_stage: {
    question: "Has your condition spread beyond where it started?",
    answer_type: "single",
    options: ["No — local/early stage", "Yes — locally advanced", "Yes — metastatic / spread to other organs", "Not sure"],
    lay_explanation: "Many trials are specific to early vs. advanced/metastatic disease.",
    mapsTo: "condition_stage",
    burden: "low",
    topic: "disease",
  },
  pregnant: {
    question: "Are you currently pregnant or breastfeeding?",
    answer_type: "yesno",
    options: ["Yes", "No", "Not applicable"],
    lay_explanation: "Pregnancy is an exclusion for most trials involving investigational drugs.",
    mapsTo: "pregnant",
    burden: "low",
    topic: "general",
  },

  // ---- Comorbidities ----
  "comorbidity:CKD": comorbidityEntry("CKD", "chronic kidney disease"),
  "comorbidity:heart_failure": comorbidityEntry("heart_failure", "heart failure"),
};

export interface SecondaryQuestion extends BankEntry {
  fact_key: string;
  priority_score: number;
}

/**
 * Build the patient-facing secondary form from prioritized missing facts.
 * Maps each candidate to a bank entry (skipping facts with no curated question),
 * dedupes by write-path (`mapsTo`), and caps at `max` — keeping the highest-
 * priority questions when truncating, then grouping by topic for display.
 */
export function generateSecondaryForm(
  prioritized: MissingFactCandidate[],
  max = 12
): SecondaryQuestion[] {
  const TOPIC_ORDER: BankEntry["topic"][] = [
    "biomarkers",
    "performance",
    "labs",
    "treatment history",
    "disease",
    "general",
  ];

  const seenPaths = new Set<string>();
  const picked: SecondaryQuestion[] = [];
  // prioritized is already sorted desc; take the best until the cap.
  for (const cand of prioritized) {
    if (cand.priority_score <= 0) continue; // zero-weight (irrelevant) facts aren't worth asking
    const entry = QUESTION_BANK[cand.fact_key];
    if (!entry) continue; // can't ask what we have no question for
    if (seenPaths.has(entry.mapsTo)) continue; // collapse duplicate write-paths
    seenPaths.add(entry.mapsTo);
    picked.push({ ...entry, fact_key: cand.fact_key, priority_score: cand.priority_score });
    if (picked.length >= max) break;
  }

  // Group by topic for display, preserving priority order within a topic.
  return picked.sort(
    (a, b) =>
      TOPIC_ORDER.indexOf(a.topic) - TOPIC_ORDER.indexOf(b.topic) ||
      b.priority_score - a.priority_score
  );
}
