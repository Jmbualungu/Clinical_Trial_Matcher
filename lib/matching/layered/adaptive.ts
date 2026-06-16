/**
 * Adaptive secondary-intake — missing-fact prioritizer (the key innovation).
 *
 * After the deterministic pre-screen + dedup, this looks at the canonical
 * criteria that survived for the CURRENT (partial) patient and asks: which facts,
 * if known, would clear the most uncertainty for the least patient burden?
 *
 * It runs BETWEEN retrieval/pre-screen and the expensive LLM verdict pass, so the
 * secondary form is built only from criteria the surviving trials actually gate
 * on — not a generic template. Pure + DB-free.
 *
 * Granularity matters: a biomarker criterion mentioning "HER2" yields the
 * specific fact key `biomarker:HER2` (a question the patient can actually answer),
 * not a useless generic "biomarkers". Token dictionaries below mirror the
 * deterministic comparator (labs.ts analytes) so "what we ask" never drifts from
 * "what we compare".
 */

import type { CanonicalSet } from "./dedup";
import type { CanonicalCriterion, PatientFacts } from "./types";
import { canonicalAnalyte } from "./labs";
import { QUESTION_BANK, BURDEN_WEIGHT, ANSWERABILITY } from "./question-bank";

export interface MissingFactCandidate {
  fact_key: string; // "biomarker:HER2" | "lab:ECOG" | "treatment:CDK4_6" | "condition_stage" | "pregnant" | ...
  criterion_type: string;
  affected_trial_count: number; // distinct surviving trials whose criteria need this fact
  hard_filter_count: number; // contributing canonicals that can hard-exclude
  answerability: number; // 0..1 (from question bank)
  burden: number; // >0 (from question bank)
  priority_score: number;
  sample_criteria: string[]; // up to 3 exemplar texts
}

// Word-boundary patterns. normalized_text is lowercased, so patterns are lowercase.
const BIOMARKER_PATTERNS: [RegExp, string][] = [
  [/\bher[\s-]?2\b/, "HER2"],
  [/\bestrogen receptor\b|\ber\b/, "ER"],
  [/\bprogesterone receptor\b|\bpr\b/, "PR"],
  [/\begfr\b/, "EGFR"],
  [/\bbrca[12]?\b/, "BRCA"],
  [/\bpik3ca\b/, "PIK3CA"],
  [/\bpd[\s-]?l1\b/, "PDL1"],
  [/\balk\b/, "ALK"],
  [/\bbraf\b/, "BRAF"],
  [/\bkras\b/, "KRAS"],
  [/\bvhl\b|\bvon hippel/, "VHL"],
];

const TREATMENT_CLASS_PATTERNS: [RegExp, string][] = [
  [/\bcdk[\s-]?4\/6\b|palbociclib|ribociclib|abemaciclib/, "CDK4_6"],
  [/trastuzumab|herceptin/, "trastuzumab"],
  [/egfr[\s\w]*(tki|inhibitor)|osimertinib|erlotinib|gefitinib|afatinib/, "EGFR_TKI"],
  [/\bplatinum\b|carboplatin|cisplatin|oxaliplatin/, "platinum"],
  [/anthracycline|doxorubicin|epirubicin|daunorubicin/, "anthracycline"],
  [/taxane|paclitaxel|docetaxel/, "taxane"],
];

const STAGE_RE = /\bmetasta|locally advanced|\badvanced\b|\bstage\s+(i{1,3}v?|[1-4])\b|\bm1\b/;

// "egfr" lowercases identically to "eGFR" (estimated GFR, a kidney lab). Only treat
// it as the EGFR oncogene biomarker when molecular context is present; otherwise it
// is the kidney lab (caught by canonicalAnalyte → lab:eGFR).
const EGFR_BIOMARKER_CONTEXT = /(mutation|exon|mutant|alteration|tki|inhibitor|rearrang|amplif|l858r|del19|activating|t790m|\begfr[\s-]?(positive|negative)\b)/;

export function biomarkerHits(text: string): string[] {
  const hits: string[] = [];
  for (const [re, key] of BIOMARKER_PATTERNS) {
    if (!re.test(text)) continue;
    if (key === "EGFR" && !EGFR_BIOMARKER_CONTEXT.test(text)) continue; // disambiguate kidney eGFR
    hits.push(key);
  }
  return hits;
}
export function treatmentHits(text: string): string[] {
  return TREATMENT_CLASS_PATTERNS.filter(([re]) => re.test(text)).map(([, key]) => key);
}

/** True when a criterion line states a disease stage (Stage I–IV / metastatic / advanced). */
export function mentionsStage(text: string): boolean {
  return STAGE_RE.test(text);
}

/** Entries in `pool` (prior treatments / meds) belonging to a treatment class —
 *  used to simulate a patient answering a "have you had <class>?" question. */
export function drugsMatchingClass(cls: string, pool: string[]): string[] {
  const pat = TREATMENT_CLASS_PATTERNS.find(([, key]) => key === cls)?.[0];
  if (!pat) return [];
  return pool.filter((d) => pat.test(d.toLowerCase()));
}

/**
 * Granular patient-fact keys a single canonical criterion references. Scans the
 * normalized text for specific biomarkers / analytes / treatment classes (the
 * extractor's residue classification is heuristic, so we scan broadly rather than
 * trust `criterion_type` alone), then falls back to a coarse key by type.
 */
export function factKeysForCanonical(c: CanonicalCriterion): string[] {
  const text = (c.normalized_text || c.raw_exemplar_text || "").toLowerCase();
  const keys = new Set<string>();

  for (const k of biomarkerHits(text)) keys.add(`biomarker:${k}`);
  const analyte = canonicalAnalyte(text);
  if (analyte) keys.add(`lab:${analyte}`);
  for (const k of treatmentHits(text)) keys.add(`treatment:${k}`);
  if (STAGE_RE.test(text)) keys.add("condition_stage");

  if (keys.size === 0) {
    switch (c.criterion_type) {
      case "biomarker":
        keys.add("biomarkers");
        break;
      case "lab_threshold":
        keys.add("labs");
        break;
      case "prior_treatment":
        keys.add("prior_treatments");
        break;
      case "stage":
        keys.add("condition_stage");
        break;
      case "pregnancy":
        keys.add("pregnant");
        break;
      case "condition":
        keys.add("conditions");
        break;
      default:
        for (const f of c.referenced_fact_fields) keys.add(f);
    }
  }
  return [...keys];
}

/** Is this fact unknown for the current (partial) patient? Granular for records. */
export function isFactMissing(factKey: string, facts: PatientFacts): boolean {
  if (factKey.startsWith("biomarker:")) {
    return facts.biomarkers[factKey.slice("biomarker:".length)] === undefined;
  }
  if (factKey.startsWith("lab:")) {
    return facts.labs[factKey.slice("lab:".length)] === undefined;
  }
  if (factKey.startsWith("treatment:")) {
    const cls = factKey.slice("treatment:".length);
    const pat = TREATMENT_CLASS_PATTERNS.find(([, key]) => key === cls)?.[0];
    if (!pat) return true;
    const hay = [...facts.prior_treatments, ...facts.medications].join(" ").toLowerCase();
    return !pat.test(hay);
  }
  switch (factKey) {
    case "condition_stage":
      return facts.condition_stage == null || facts.condition_stage === "";
    case "pregnant":
      return facts.pregnant == null;
    case "conditions":
      return facts.conditions.length === 0;
    case "comorbidities":
      return facts.comorbidities.length === 0;
    case "biomarkers":
      return Object.keys(facts.biomarkers).length === 0;
    case "labs":
      return Object.keys(facts.labs).length === 0;
    case "prior_treatments":
      return facts.prior_treatments.length === 0;
    case "medications":
      return facts.medications.length === 0;
    case "age":
      return facts.age == null;
    case "sex":
      return facts.sex == null;
    default:
      return false;
  }
}

interface Agg {
  fact_key: string;
  criterion_type: string;
  trials: Set<string>;
  hard_filter_count: number;
  exclusion: boolean;
  samples: string[];
}

/**
 * Rank the missing facts most worth asking about. priority =
 *   relevance_weight × gating_importance × answerability ÷ burden
 * where relevance_weight sums the contributing trials (optionally weighted by
 * each trial's condition relevance, so distractor trials that leak in via the
 * recall-first candidate filter don't drive the form), gating_importance is 1.0,
 * ×1.5 if any contributing canonical can hard-exclude, ×1.3 if exclusion-polarity.
 *
 * `relevanceByNct` (optional): nct_id → condition relevance (0..1). When omitted
 * every trial counts as 1 (raw frequency).
 */
export function prioritizeMissingFacts(
  set: CanonicalSet,
  facts: PatientFacts,
  relevanceByNct?: Map<string, number>
): MissingFactCandidate[] {
  // canonical_id → distinct trial nct_ids
  const trialsByCanonical = new Map<string, Set<string>>();
  for (const e of set.edges) {
    if (!trialsByCanonical.has(e.canonical_id)) trialsByCanonical.set(e.canonical_id, new Set());
    trialsByCanonical.get(e.canonical_id)!.add(e.nct_id);
  }

  const byKey = new Map<string, Agg>();
  for (const c of set.canonicals) {
    const trials = trialsByCanonical.get(c.canonical_id) ?? new Set<string>();
    for (const key of factKeysForCanonical(c)) {
      if (!isFactMissing(key, facts)) continue;
      let agg = byKey.get(key);
      if (!agg) {
        agg = { fact_key: key, criterion_type: String(c.criterion_type), trials: new Set(), hard_filter_count: 0, exclusion: false, samples: [] };
        byKey.set(key, agg);
      }
      for (const t of trials) agg.trials.add(t);
      if (c.hard_filter_allowed) agg.hard_filter_count++;
      if (c.inclusion_or_exclusion === "exclusion") agg.exclusion = true;
      if (agg.samples.length < 3) agg.samples.push(c.raw_exemplar_text);
    }
  }

  const candidates: MissingFactCandidate[] = [];
  for (const agg of byKey.values()) {
    const entry = QUESTION_BANK[agg.fact_key];
    const burden = entry ? BURDEN_WEIGHT[entry.burden] : 2;
    const answerability = entry ? ANSWERABILITY[entry.burden] : 0.5;
    const gating = 1.0 * (agg.hard_filter_count > 0 ? 1.5 : 1) * (agg.exclusion ? 1.3 : 1);
    const affected = agg.trials.size;
    // Relevance-weighted trial count: distractor trials (relevance ~0) barely count.
    const weight = relevanceByNct
      ? [...agg.trials].reduce((s, nct) => s + (relevanceByNct.get(nct) ?? 0), 0)
      : affected;
    const priority_score = (weight * gating * answerability) / burden;
    candidates.push({
      fact_key: agg.fact_key,
      criterion_type: agg.criterion_type,
      affected_trial_count: affected,
      hard_filter_count: agg.hard_filter_count,
      answerability,
      burden,
      priority_score,
      sample_criteria: agg.samples,
    });
  }

  return candidates.sort(
    (a, b) =>
      b.priority_score - a.priority_score ||
      b.affected_trial_count - a.affected_trial_count ||
      a.fact_key.localeCompare(b.fact_key)
  );
}
