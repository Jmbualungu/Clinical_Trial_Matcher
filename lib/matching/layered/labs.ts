/**
 * Layered matcher — deterministic lab / vital / performance-score handling (spec §8).
 *
 * Two distinct jobs:
 *   1. Threshold/range EXTRACTION (once per criterion, cacheable). Standard
 *      wording is parsed deterministically; non-standard wording returns null
 *      and is routed to the LLM once as a canonical criterion.
 *   2. COMPARISON (pure arithmetic, every time). NEVER calls the LLM.
 *
 * Patient values live in PatientFacts.labs (analytes + vitals/scores), e.g.
 * { ANC: 1800, systolic_bp: 152, LVEF: 60, ECOG: 1, HbA1c: 5.6 }.
 */

import type { CriterionStatus } from "./types";

export type LabComparison =
  | { kind: "threshold"; analyte: string; operator: ">=" | "<=" | ">" | "<"; value: number; unit: string | null }
  | { kind: "range"; analyte: string; min: number; max: number; unit: string | null }
  | { kind: "uln"; analyte: string }; // ULN-relative: structure known, value not computable

/**
 * Canonical analyte/vital/score aliases → normalized key (matches PatientFacts.labs keys).
 * Longest-match wins. Lowercased comparison.
 */
export const ANALYTE_ALIASES: Record<string, string> = {
  // hematology
  "absolute neutrophil count": "ANC",
  anc: "ANC",
  neutrophils: "ANC",
  "neutrophil count": "ANC",
  platelets: "platelets",
  "platelet count": "platelets",
  platelet: "platelets",
  plt: "platelets",
  hemoglobin: "hemoglobin",
  haemoglobin: "hemoglobin",
  hgb: "hemoglobin",
  "hb ": "hemoglobin",
  hematocrit: "hematocrit",
  haematocrit: "hematocrit",
  hct: "hematocrit",
  "white blood cell count": "WBC",
  "white blood cell": "WBC",
  "white blood cells": "WBC",
  wbc: "WBC",
  leukocytes: "WBC",
  inr: "INR",
  // renal
  "creatinine clearance": "creatinine_clearance",
  crcl: "creatinine_clearance",
  "cockcroft-gault": "creatinine_clearance",
  egfr: "eGFR",
  "estimated gfr": "eGFR",
  gfr: "eGFR",
  creatinine: "creatinine",
  // hepatic
  "total bilirubin": "bilirubin",
  bilirubin: "bilirubin",
  tbili: "bilirubin",
  ast: "AST",
  sgot: "AST",
  "aspartate aminotransferase": "AST",
  alt: "ALT",
  sgpt: "ALT",
  "alanine aminotransferase": "ALT",
  "alkaline phosphatase": "ALP",
  alp: "ALP",
  albumin: "albumin",
  // electrolytes / metabolic
  potassium: "potassium",
  sodium: "sodium",
  calcium: "calcium",
  magnesium: "magnesium",
  glucose: "glucose",
  "fasting glucose": "glucose",
  hba1c: "HbA1c",
  "hemoglobin a1c": "HbA1c",
  "glycated hemoglobin": "HbA1c",
  // lipids
  "ldl cholesterol": "LDL",
  ldl: "LDL",
  triglycerides: "triglycerides",
  "total cholesterol": "cholesterol",
  // vitals & performance scores
  ecog: "ECOG",
  "ecog performance status": "ECOG",
  "performance status": "ECOG",
  karnofsky: "Karnofsky",
  "karnofsky performance status": "Karnofsky",
  kps: "Karnofsky",
  lvef: "LVEF",
  "left ventricular ejection fraction": "LVEF",
  "ejection fraction": "LVEF",
  bmi: "BMI",
  "body mass index": "BMI",
  "systolic blood pressure": "systolic_bp",
  "systolic bp": "systolic_bp",
  sbp: "systolic_bp",
  "diastolic blood pressure": "diastolic_bp",
  "diastolic bp": "diastolic_bp",
  dbp: "diastolic_bp",
};

const OPERATOR_TOKENS: { re: RegExp; op: ">=" | "<=" | ">" | "<" }[] = [
  { re: /≥|>=|greater than or equal to|at least|no less than|minimum of|≧/i, op: ">=" },
  { re: /≤|<=|less than or equal to|at most|no more than|maximum of|not exceeding|up to|≦/i, op: "<=" },
  { re: />|greater than|above|exceeding/i, op: ">" },
  { re: /<|less than|below|under/i, op: "<" },
];

/** Resolve an analyte phrase to a canonical key (longest contained alias), or null. */
export function canonicalAnalyte(phrase: string): string | null {
  const key = " " + phrase.trim().toLowerCase() + " ";
  let best: string | null = null;
  let bestLen = 0;
  for (const alias of Object.keys(ANALYTE_ALIASES)) {
    // Word-ish containment; pad alias so short ones (anc, alt) match on boundaries.
    if (key.includes(alias.length <= 4 ? ` ${alias} ` : alias) && alias.length > bestLen) {
      best = ANALYTE_ALIASES[alias];
      bestLen = alias.length;
    }
  }
  return best;
}

function parseNum(s: string): number | null {
  const n = parseFloat(s.replace(/,/g, ""));
  return Number.isNaN(n) ? null : n;
}

/**
 * Extract a structured comparison from a single criterion's text. Returns null
 * for non-standard wording → routed to the LLM.
 */
export function extractLabThreshold(text: string): LabComparison | null {
  if (!text) return null;
  const t = text.replace(/,(?=\d{3}\b)/g, ""); // strip thousands separators
  const analyte = canonicalAnalyte(t);
  if (!analyte) return null;

  // ULN-relative ("≤ 2.5 x ULN", "< 3 times the upper limit of normal").
  if (/\b(x|×|times)\s*(the\s*)?(upper limit of normal|uln)\b/i.test(t) || /\buln\b/i.test(t)) {
    return { kind: "uln", analyte };
  }

  // Range ("ECOG 0-1", "BMI 18.5 to 40", "between 18 and 75").
  const rangeMatch = t.match(/(\d+(?:\.\d+)?)\s*(?:-|–|to|and)\s*(\d+(?:\.\d+)?)/i);
  if (rangeMatch && !OPERATOR_TOKENS.some((o) => o.re.test(t))) {
    const a = parseNum(rangeMatch[1]);
    const b = parseNum(rangeMatch[2]);
    if (a != null && b != null) {
      return { kind: "range", analyte, min: Math.min(a, b), max: Math.max(a, b), unit: null };
    }
  }

  // Threshold ("ANC ≥ 1500/µL", "ECOG ≤ 1", "LVEF > 50%").
  const opMatch = OPERATOR_TOKENS.find((o) => o.re.test(t));
  if (!opMatch) return null;
  const numMatch = t.match(/(\d+(?:\.\d+)?)\s*(x\s*10\^?\d+\s*)?([a-zµ%/]+(?:\/[a-zµ]+)?)?/i);
  if (!numMatch) return null;
  const value = parseNum(numMatch[1]);
  if (value == null) return null;
  const unit = numMatch[3] ? numMatch[3].trim() : null;
  return { kind: "threshold", analyte, operator: opMatch.op, value, unit };
}

/**
 * Pure-arithmetic comparison. NEVER calls the LLM.
 *   - patient has the analyte → "met" | "not_met"
 *   - patient lacks the analyte, or ULN-relative (not computable) → "unknown_patient_data"
 */
export function compareLab(
  comparison: LabComparison,
  patientLabs: Record<string, number>
): CriterionStatus {
  if (comparison.kind === "uln") return "unknown_patient_data";

  const have = Object.prototype.hasOwnProperty.call(patientLabs, comparison.analyte);
  if (!have) return "unknown_patient_data";
  const v = patientLabs[comparison.analyte];
  if (typeof v !== "number" || Number.isNaN(v)) return "unknown_patient_data";

  if (comparison.kind === "range") {
    return v >= comparison.min && v <= comparison.max ? "met" : "not_met";
  }
  switch (comparison.operator) {
    case ">=":
      return v >= comparison.value ? "met" : "not_met";
    case "<=":
      return v <= comparison.value ? "met" : "not_met";
    case ">":
      return v > comparison.value ? "met" : "not_met";
    case "<":
      return v < comparison.value ? "met" : "not_met";
    default:
      return "unknown_patient_data";
  }
}
