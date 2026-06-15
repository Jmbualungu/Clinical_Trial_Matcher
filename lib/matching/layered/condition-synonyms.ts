/**
 * Layered matcher — small static condition synonym map (spec §9).
 *
 * Used ONLY for high-confidence deterministic condition matching — a
 * conservative, offline, exact-ish lookup so the deterministic layer can keep
 * (not exclude) trials at high confidence. Not an LLM ontology bridge.
 *
 * Recall-first: condition only ever HARD-excludes at high confidence; ambiguous
 * matches keep the trial and route nuance to the LLM.
 */

/** canonical concept → set of surface synonyms (all lowercased). */
const CONDITION_SYNONYMS: Record<string, string[]> = {
  type_2_diabetes: ["type 2 diabetes", "t2dm", "diabetes mellitus type 2", "type ii diabetes", "niddm"],
  parkinsons: ["parkinson", "parkinson's disease", "parkinsons disease", "pd"],
  asthma: ["asthma", "asthmatic"],
  breast_cancer: ["breast cancer", "breast carcinoma", "carcinoma of the breast", "her2", "triple negative breast"],
  depression: ["depression", "major depressive disorder", "mdd", "depressive disorder"],
  lung_cancer: ["lung cancer", "nsclc", "non-small cell lung", "non small cell lung", "sclc", "small cell lung", "adenocarcinoma of lung", "lung adenocarcinoma"],
  heart_failure: ["heart failure", "chf", "congestive heart failure", "hfref", "hfpef"],
  multiple_sclerosis: ["multiple sclerosis", "ms", "relapsing remitting ms", "rrms"],
  chronic_kidney_disease: ["chronic kidney disease", "ckd", "renal insufficiency", "chronic renal"],
  ovarian_cancer: ["ovarian cancer", "ovarian carcinoma", "carcinoma of the ovary"],
  prostate_cancer: ["prostate cancer", "prostate carcinoma", "carcinoma of the prostate"],
  fop: ["fibrodysplasia ossificans progressiva", "fop"],
  alzheimers: ["alzheimer", "alzheimer's disease", "alzheimers disease", "ad", "dementia of the alzheimer"],
  obesity: ["obesity", "obese", "overweight"],
  ischemic_stroke: ["ischemic stroke", "ischaemic stroke", "acute ischemic stroke", "cerebral infarction"],
  hypertension: ["hypertension", "high blood pressure", "essential hypertension", "htn", "resistant hypertension", "hypertensive"],
  von_hippel_lindau: ["von hippel-lindau", "von hippel lindau", "von hippel-lindau disease", "vhl", "vhl disease", "vhl syndrome"],
};

/** Reverse index: synonym → canonical concept. */
const SYNONYM_TO_CONCEPT: Record<string, string> = (() => {
  const idx: Record<string, string> = {};
  for (const [concept, syns] of Object.entries(CONDITION_SYNONYMS)) {
    for (const s of syns) idx[s] = concept;
  }
  return idx;
})();

/** Map a free-text condition phrase to a canonical concept, or null. */
export function conceptOf(phrase: string): string | null {
  if (!phrase) return null;
  const key = phrase.trim().toLowerCase();
  if (SYNONYM_TO_CONCEPT[key]) return SYNONYM_TO_CONCEPT[key];
  // Longest contained-synonym wins (avoids "ms" matching inside other words by
  // requiring word-ish boundaries for very short aliases).
  let best: string | null = null;
  let bestLen = 0;
  for (const [syn, concept] of Object.entries(SYNONYM_TO_CONCEPT)) {
    if (syn.length <= 3) {
      const bounded = new RegExp(`\\b${syn}\\b`, "i");
      if (bounded.test(key) && syn.length > bestLen) {
        best = concept;
        bestLen = syn.length;
      }
    } else if (key.includes(syn) && syn.length > bestLen) {
      best = concept;
      bestLen = syn.length;
    }
  }
  return best;
}

export interface ConditionMatch {
  matched: boolean;
  /** high = both sides resolved to known concepts (confident match OR mismatch). */
  confidence: "high" | "low";
  concept: string | null;
  /** true when BOTH sides resolve to known concepts but share none (confident mismatch). */
  mismatch: boolean;
}

/**
 * Condition match between a patient's conditions and a trial's condition terms,
 * using the static synonym map. Three outcomes:
 *   - confident MATCH  — both resolve and share a concept   (matched, high)
 *   - confident MISMATCH — both resolve, share none          (mismatch, high)
 *   - UNKNOWN — at least one side doesn't resolve            (low; never exclude)
 *
 * Per spec §9, condition may hard-exclude ONLY at high confidence — i.e. only on
 * a confident mismatch, never when a side is unresolved.
 */
export function matchCondition(
  patientConditions: string[],
  trialConditionTerms: string[]
): ConditionMatch {
  const patientConcepts = new Set(
    patientConditions.map(conceptOf).filter((c): c is string => Boolean(c))
  );
  const trialConcepts = new Set(
    trialConditionTerms.map(conceptOf).filter((c): c is string => Boolean(c))
  );

  if (patientConcepts.size === 0 || trialConcepts.size === 0) {
    return { matched: false, confidence: "low", concept: null, mismatch: false };
  }
  for (const c of patientConcepts) {
    if (trialConcepts.has(c)) {
      return { matched: true, confidence: "high", concept: c, mismatch: false };
    }
  }
  // Both sides resolved to known concepts but none overlap → confident mismatch.
  return { matched: false, confidence: "high", concept: null, mismatch: true };
}

// Generic onco/disease words that don't disambiguate a condition (excluded from
// the token-overlap fallback so "breast cancer" doesn't look relevant to "lung
// cancer" just because both contain "cancer").
const RELEVANCE_STOPWORDS = new Set([
  "cancer", "carcinoma", "tumor", "tumour", "neoplasm", "disease", "disorder",
  "syndrome", "chronic", "acute", "stage", "advanced", "metastatic", "type",
  "with", "and", "the", "study", "patients",
]);

function significantTokens(conditions: string[]): Set<string> {
  const out = new Set<string>();
  for (const w of conditions.join(" ").toLowerCase().split(/[^a-z0-9]+/)) {
    if (w.length > 3 && !RELEVANCE_STOPWORDS.has(w)) out.add(w);
  }
  return out;
}

/**
 * Condition relevance in [0,1] for RANKING (spec §11 priority #2). Falls back to
 * significant-token overlap when the synonym map can't resolve a side, so real
 * trial condition strings (e.g. "Diabetes", "Lymphoma") still rank sensibly.
 *   1.0  = confident concept match
 *   0.0  = confident mismatch
 *   else = |shared significant tokens| / |patient significant tokens|
 */
export function conditionRelevance(
  patientConditions: string[],
  trialConditions: string[]
): number {
  const m = matchCondition(patientConditions, trialConditions);
  if (m.matched) return 1;
  if (m.mismatch) return 0;
  const p = significantTokens(patientConditions);
  const t = significantTokens(trialConditions);
  if (p.size === 0 || t.size === 0) return 0;
  let shared = 0;
  for (const w of p) if (t.has(w)) shared++;
  return shared / p.size;
}
