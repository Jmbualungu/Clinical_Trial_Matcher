/**
 * Layered matcher — deterministic binary-criterion extractors (spec §12 task 4).
 *
 * Produces `BinaryCriterion[]` for a trial from:
 *   - structured fields on trial_eligibility_raw / the app's trials (age/sex/
 *     healthy volunteer) — zero LLM,
 *   - regex over free-text criterion lines (age, sex, pregnancy, labs/vitals/
 *     performance scores, administrative boilerplate),
 *   - the residue (prior-treatment / biomarker / stage / other) → routed to the
 *     LLM once, after dedup.
 *
 * The free-text resolver (`resolveFreeTextCriterion`) is the lever that keeps the
 * LLM payload small: it resolves everything it confidently can BEFORE the LLM.
 *
 * `hard_filter_allowed = true` only for the high-confidence structured filters
 * (spec §9). Text-derived criteria are supplementary (never hard-exclude).
 */

import type { CTMLDocument, Criterion, CriterionGroup } from "@/lib/schema/ctml";
import type { BinaryCriterion, CriterionType, TrialNormalized } from "./types";
import { extractLabThreshold, type LabComparison } from "./labs";

/** Flatten a CTML criterion group to its atomic criteria. */
export function flattenCtml(group: CriterionGroup | undefined): Criterion[] {
  if (!group) return [];
  const out: Criterion[] = [];
  for (const item of group.criteria) {
    if ("criteria" in item) out.push(...flattenCtml(item));
    else out.push(item as Criterion);
  }
  return out;
}

const RE_PREGNANCY = /pregnan|lactat|breast-?feed|nursing/i;
const RE_PRIOR_TX = /\bprior\b|previous(ly)?|received|treated with|line of therapy|refractory|relapsed|naive|washout|weeks since|within \d+ (days|weeks|months) (of|prior|after)/i;
const RE_BIOMARKER = /her2|egfr|\balk\b|pd-?l1|braf|kras|biomarker|mutation|amplif|expression|receptor (positive|negative)|\bpositive\b|\bnegative\b|wild-?type/i;
const RE_STAGE = /stage\s+(i{1,3}v?|[1-4])|metastatic|advanced|locally advanced|grade\s+\d|recurrent|resectable/i;
const RE_ADMIN = /informed consent|written consent|sign(ed)? (a )?(written )?consent|able and willing|willing and able|willing to comply|able to comply|comply with (the|all|study)|life expectancy|able to swallow|able to understand|ability to understand|adequate (venous|intravenous) access|capable of understanding|provide written|willing to provide|undergo study procedures/i;

// Documentary / site-confirmed boilerplate — the site verifies these at screening
// and they are NOT resolvable from the patient profile we collect, so an LLM call
// would only return "unknown". Routed to `administrative` (open "confirm with
// study team" item) at zero LLM cost.
const RE_SITE_CONFIRMED = /\bmeasurable disease\b|\brecist\b|target lesion|evaluable disease|histolog|cytolog|pathologically (confirmed|proven|documented)|archival (tissue|tumou?r)|tissue (sample|specimen|block)|adequate\s+[\w,\s/-]*\bfunction\b|hypersensitivity|allergic reaction|anaphylax|known allergy|intoleran(?:ce|t) to (?:the |study )|contracept|birth control|highly effective method|barrier method|willing(?:ness)? to use/i;

// Excludable comorbidities/conditions named in a (usually exclusion) line. Matched
// against patient.comorbidities; resolves to met/not_met/unknown with NO LLM.
const COMORBIDITY_PATTERNS: [RegExp, string][] = [
  [/\bhiv\b|human immunodeficiency/i, "hiv"],
  [/hepatitis\s*b\b|\bhbv\b/i, "hepatitis b"],
  [/hepatitis\s*c\b|\bhcv\b/i, "hepatitis c"],
  [/\btuberculosis\b|\btb\b/i, "tuberculosis"],
  [/autoimmune/i, "autoimmune"],
  [/myocardial infarction|heart attack/i, "myocardial infarction"],
  [/arrhythmia|atrial fibrillation|bradyarrhythmi/i, "arrhythmia"],
  [/unstable angina/i, "unstable angina"],
  [/\bstroke\b|cerebrovascular accident|\bcva\b/i, "stroke"],
  [/(?:brain|cns|leptomeningeal)\s*(?:metasta|involvement|disease)/i, "brain metastasis"],
  [/(?:other|second|secondary|additional|prior)\s+(?:primary\s+)?(?:malignan|cancer|carcinoma)|history of (?:another |a second )?(?:malignan|cancer)/i, "other malignancy"],
];

/** Canonical comorbidity token a line names, or null. Used both to TYPE a trial
 *  criterion and to detect the same condition in a patient's comorbidity list. */
export function comorbidityToken(text: string): string | null {
  for (const [re, tok] of COMORBIDITY_PATTERNS) if (re.test(text)) return tok;
  return null;
}

/** Parse an age statement → {operator, value} when the line is clearly about age. */
function parseAgeCriterion(text: string): { operator: ">=" | "<="; value: number } | null {
  if (!/\bage\b|\byears?\b|\byrs?\b|\byo\b|older|younger/i.test(text)) return null;
  let m: RegExpMatchArray | null;
  if ((m = text.match(/(\d{1,3})\s*(?:years?|yrs?)?\s*(?:or|and)\s*(?:older|above|greater)/i))) return { operator: ">=", value: parseInt(m[1]) };
  if ((m = text.match(/(?:age\s*)?(?:≥|>=|at least|older than|greater than or equal to|minimum (?:age )?of)\s*(\d{1,3})/i))) return { operator: ">=", value: parseInt(m[1]) };
  if ((m = text.match(/(?:age\s*)?(?:≤|<=|under|younger than|less than or equal to|no older than|maximum (?:age )?of|up to)\s*(\d{1,3})/i))) return { operator: "<=", value: parseInt(m[1]) };
  if ((m = text.match(/between\s*(\d{1,3})\s*(?:and|to|-|–)\s*(\d{1,3})\s*years?/i))) return { operator: ">=", value: parseInt(m[1]) };
  if ((m = text.match(/(\d{1,3})\s*(?:to|-|–)\s*(\d{1,3})\s*years?\s*(?:of age)?/i))) return { operator: ">=", value: parseInt(m[1]) };
  return null;
}

/** Sex stated in free text ("male patients only", "women only"). */
function parseSexCriterion(text: string): "male" | "female" | null {
  if (/\b(male|men)\b[^.]*\bonly\b|only\s+(male|men)\b|male (patients|subjects|participants) only/i.test(text)) return "male";
  if (/\b(female|women)\b[^.]*\bonly\b|only\s+(female|women)\b|female (patients|subjects|participants) only/i.test(text)) return "female";
  return null;
}

function labValue(lab: LabComparison): string {
  if (lab.kind === "threshold") return `${lab.analyte}${lab.operator}${lab.value}${lab.unit ?? ""}`;
  if (lab.kind === "range") return `${lab.analyte}:${lab.min}-${lab.max}`;
  return `${lab.analyte}:uln`;
}

/** Heuristically type a residual free-text criterion the resolvers couldn't handle. */
function classifyResidue(text: string): CriterionType {
  if (RE_PRIOR_TX.test(text)) return "prior_treatment";
  if (RE_BIOMARKER.test(text)) return "biomarker";
  if (RE_STAGE.test(text)) return "stage";
  return "other";
}

/**
 * Resolve one free-text criterion line to a BinaryCriterion, deterministically
 * when confident; otherwise mark it for the LLM. Order matters (most specific
 * first). Text-derived criteria never hard-exclude (supplementary to structured).
 */
function resolveFreeTextCriterion(
  text: string,
  side: "inclusion" | "exclusion",
  criterion_id: string
): BinaryCriterion {
  const base = { criterion_id, source_text: text, inclusion_or_exclusion: side } as const;

  // 1. Lab / vital / performance score (ANC, ECOG, LVEF, BP, BMI, HbA1c, ...).
  const lab = extractLabThreshold(text);
  if (lab) {
    return {
      ...base,
      type: "lab_threshold",
      operator: lab.kind === "threshold" ? lab.operator : lab.kind,
      value: labValue(lab),
      confidence: 0.85,
      parser: "lab_threshold",
      hard_filter_allowed: false,
    };
  }

  // 2. Age stated in text.
  const age = parseAgeCriterion(text);
  if (age) {
    return { ...base, type: "age", operator: age.operator, value: age.value, confidence: 0.85, parser: "regex", hard_filter_allowed: false };
  }

  // 3. Sex stated in text.
  const sex = parseSexCriterion(text);
  if (sex) {
    return { ...base, type: "sex", operator: "is", value: sex, confidence: 0.85, parser: "regex", hard_filter_allowed: false };
  }

  // 4. Pregnancy / lactation.
  if (RE_PREGNANCY.test(text)) {
    return { ...base, type: "pregnancy", operator: "no_pregnancy", value: null, confidence: 0.8, parser: "regex", hard_filter_allowed: false };
  }

  // 5. Patient-resolvable clinical residue (biomarker / prior-treatment / stage).
  //    Typed here; the deterministic evaluator resolves them against patient facts
  //    and only the genuinely-ambiguous ones fall through to the LLM.
  const residueType = classifyResidue(text);
  if (residueType !== "other") {
    return { ...base, type: residueType, operator: "llm_review", value: null, confidence: 0.5, parser: "ctml", hard_filter_allowed: false };
  }

  // 6. Excludable comorbidity named on an exclusion line → resolve vs the patient's
  //    disclosed comorbidities (no LLM). Inclusion mentions are the target disease.
  if (side === "exclusion") {
    const como = comorbidityToken(text);
    if (como) {
      return { ...base, type: "comorbidity", operator: "excludes_condition", value: como, confidence: 0.7, parser: "dictionary", hard_filter_allowed: false };
    }
  }

  // 7. Administrative + documentary/site-confirmed boilerplate — NEVER sent to LLM.
  if (RE_ADMIN.test(text) || RE_SITE_CONFIRMED.test(text)) {
    return { ...base, type: "administrative", operator: "site_confirmed", value: null, confidence: 0.7, parser: "regex", hard_filter_allowed: false };
  }

  // 8. Genuine "other" residue → LLM.
  return { ...base, type: "other", operator: "llm_review", value: null, confidence: 0.5, parser: "ctml", hard_filter_allowed: false };
}

/** Split a raw text blob into criterion-like lines (fallback when no CTML). */
function textLines(blob: string): string[] {
  return blob
    .split(/\n|(?:^|\s)[-•*]\s+|(?<=[.;])\s+(?=[A-Z0-9])/m)
    .map((l) => l.replace(/^(inclusion|exclusion) criteria\s*:?/i, "").trim())
    .filter((l) => l.length > 8);
}

export function extractBinaryCriteria(
  trial: TrialNormalized,
  ctml: CTMLDocument | null
): BinaryCriterion[] {
  const out: BinaryCriterion[] = [];

  // ---- Structured-field criteria (deterministic, hard-filter allowed) ----
  if (trial.min_age != null) {
    out.push({ criterion_id: "age_min", type: "age", operator: ">=", value: trial.min_age, source_text: `Minimum age ${trial.min_age} years`, inclusion_or_exclusion: "inclusion", confidence: 1, parser: "structured_field", hard_filter_allowed: true });
  }
  if (trial.max_age != null) {
    out.push({ criterion_id: "age_max", type: "age", operator: "<=", value: trial.max_age, source_text: `Maximum age ${trial.max_age} years`, inclusion_or_exclusion: "inclusion", confidence: 1, parser: "structured_field", hard_filter_allowed: true });
  }
  if (trial.sex !== "all") {
    out.push({ criterion_id: "sex", type: "sex", operator: "is", value: trial.sex, source_text: `Eligible sex: ${trial.sex}`, inclusion_or_exclusion: "inclusion", confidence: 1, parser: "structured_field", hard_filter_allowed: true });
  }
  if (trial.accepts_healthy_volunteers === false) {
    out.push({ criterion_id: "healthy_volunteer", type: "healthy_volunteer", operator: "no_healthy_volunteers", value: null, source_text: "Does not accept healthy volunteers", inclusion_or_exclusion: "inclusion", confidence: 1, parser: "structured_field", hard_filter_allowed: true });
  }
  if (RE_PREGNANCY.test(trial.exclusion_text) || RE_PREGNANCY.test(trial.eligibility_text_raw)) {
    out.push({ criterion_id: "pregnancy", type: "pregnancy", operator: "no_pregnancy", value: null, source_text: "Pregnancy/lactation is an exclusion criterion", inclusion_or_exclusion: "exclusion", confidence: 0.9, parser: "regex", hard_filter_allowed: true });
  }
  if (trial.conditions.length > 0) {
    out.push({ criterion_id: "condition", type: "condition", operator: "has_condition", value: trial.conditions.join("; "), source_text: `Trial conditions: ${trial.conditions.join(", ")}`, inclusion_or_exclusion: "inclusion", confidence: 0.8, parser: "dictionary", hard_filter_allowed: true });
  }

  // ---- Free-text criteria: resolve deterministically before the LLM ----
  const ctmlAll: { text: string; side: "inclusion" | "exclusion"; id: string }[] = [];
  const ctmlInc = flattenCtml(ctml?.inclusion);
  const ctmlExc = flattenCtml(ctml?.exclusion);
  if (ctmlInc.length > 0 || ctmlExc.length > 0) {
    for (const c of ctmlInc) ctmlAll.push({ text: c.normalized_text || c.text, side: "inclusion", id: c.id });
    for (const c of ctmlExc) ctmlAll.push({ text: c.normalized_text || c.text, side: "exclusion", id: c.id });
  } else {
    // Fallback when no CTML: split the raw text into lines.
    let i = 0;
    for (const text of textLines(trial.inclusion_text)) ctmlAll.push({ text, side: "inclusion", id: `inc_line_${++i}` });
    for (const text of textLines(trial.exclusion_text)) ctmlAll.push({ text, side: "exclusion", id: `exc_line_${++i}` });
  }

  for (const { text, side, id } of ctmlAll) {
    // Skip lines already covered by the structured pregnancy criterion.
    if (RE_PREGNANCY.test(text) && out.some((c) => c.criterion_id === "pregnancy")) continue;
    out.push(resolveFreeTextCriterion(text, side, id));
  }

  return out;
}
