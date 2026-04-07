/**
 * Stage 1 retrieval — deterministic SQL narrowing.
 *
 * Takes a user profile, runs structured filters against trial_core /
 * trial_site / trial_eligibility_raw, scores candidates, and returns
 * a ranked shortlist for Stage 2 LLM reasoning.
 */

import { SupabaseClient } from "@supabase/supabase-js";
import { expandCondition, type ConditionExpansion } from "@/lib/ontology/condition-expander";

export interface RetrievalInput {
  condition: string;
  age?: number;
  sex?: "male" | "female" | "other" | "prefer_not_to_say";
  location?: { city?: string; state?: string; country?: string };
  max_results?: number;
}

export interface RetrievalCandidate {
  nct_id: string;
  title: string;
  brief_title: string | null;
  status: string;
  phase: string | null;
  sponsor: string | null;
  brief_summary: string | null;
  condition_cluster: string[];
  retrieval_score: number;
  score_breakdown: {
    condition_match: number;
    age_eligible: boolean;
    sex_eligible: boolean;
    has_nearby_site: boolean;
  };
}

export interface RetrievalResult {
  candidates: RetrievalCandidate[];
  total_screened: number;
  expansion: ConditionExpansion;
  retrieval_params: RetrievalInput;
}

// Strip characters that break PostgREST ILIKE filters
function sanitizeTerm(term: string): string {
  return term
    .replace(/[''`]/g, "")   // apostrophes: alzheimer's → alzheimers
    .replace(/-/g, " ")      // hyphens: treatment-resistant → treatment resistant
    .replace(/\s+/g, " ")
    .trim();
}

// Extract the most diagnostically meaningful keyword from a condition phrase.
// Used as a broad fallback when multi-word phrases return 0 results.
const SKIP_PREFIXES = new Set([
  "type", "stage", "grade", "chronic", "acute", "advanced", "early", "late",
  "treatment", "resistant", "refractory", "newly", "diagnosed", "ischemic",
  "non", "moderate", "severe", "mild", "primary", "secondary", "metastatic",
]);
const GENERIC_SUFFIXES = new Set([
  "disease", "disorder", "syndrome", "condition", "failure",
]);

function extractKeyword(condition: string): string {
  const words = condition
    .toLowerCase()
    .replace(/[''`]/g, "")
    .replace(/-/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3);

  // Filter out leading skip-prefixes
  const meaningful = words.filter((w) => !SKIP_PREFIXES.has(w));
  if (meaningful.length === 0) return words[0] ?? condition.split(" ")[0];

  // Prefer non-generic suffix words; fall back to last meaningful word
  const nonGeneric = meaningful.filter((w) => !GENERIC_SUFFIXES.has(w));
  return nonGeneric[nonGeneric.length - 1] ?? meaningful[meaningful.length - 1];
}

function normalizeSex(sex: RetrievalInput["sex"]): string[] {
  if (!sex || sex === "other" || sex === "prefer_not_to_say") return ["ALL"];
  if (sex === "male") return ["MALE", "ALL"];
  if (sex === "female") return ["FEMALE", "ALL"];
  return ["ALL"];
}

function parseAgeYears(ageStr: string | null): number | null {
  if (!ageStr) return null;
  const match = ageStr.match(/(\d+)\s*(year|yr)/i);
  if (match) return parseInt(match[1]);
  const monthMatch = ageStr.match(/(\d+)\s*month/i);
  if (monthMatch) return Math.floor(parseInt(monthMatch[1]) / 12);
  return null;
}

function scoreCandidate(
  trial: Record<string, unknown>,
  expansion: ConditionExpansion,
  input: RetrievalInput,
  hasNearbySite: boolean
): RetrievalCandidate["score_breakdown"] & { total: number } {
  const cluster = (trial.condition_cluster as string[]) ?? [];
  const clusterLower = cluster.map((c) => c.toLowerCase());

  // Condition match score (0–0.6)
  let conditionMatch = 0;
  for (const term of expansion.aact_condition_strings) {
    if (clusterLower.some((c) => c.includes(term) || term.includes(c))) {
      conditionMatch = 0.6;
      break;
    }
  }
  // Partial match fallback
  if (conditionMatch === 0) {
    const words = input.condition.toLowerCase().split(/\s+/);
    if (words.some((w) => w.length > 3 && clusterLower.some((c) => c.includes(w)))) {
      conditionMatch = 0.3;
    }
  }

  // Age eligibility (0 or 0.2)
  let ageEligible = true;
  if (input.age !== undefined) {
    const minAge = parseAgeYears(trial.min_age as string | null);
    const maxAge = parseAgeYears(trial.max_age as string | null);
    if (minAge !== null && input.age < minAge) ageEligible = false;
    if (maxAge !== null && input.age > maxAge) ageEligible = false;
  }

  // Sex eligibility (0 or 0.1)
  const eligSex = (trial.sex as string) ?? "ALL";
  const allowedSexes = normalizeSex(input.sex);
  const sexEligible = eligSex === "ALL" || allowedSexes.includes(eligSex);

  // Location signal (0 or 0.1)
  const locationScore = hasNearbySite ? 0.1 : 0;

  const total =
    conditionMatch +
    (ageEligible ? 0.2 : 0) +
    (sexEligible ? 0.1 : 0) +
    locationScore;

  return {
    condition_match: conditionMatch,
    age_eligible: ageEligible,
    sex_eligible: sexEligible,
    has_nearby_site: hasNearbySite,
    total,
  };
}

export async function retrieveCandidates(
  supabase: SupabaseClient,
  input: RetrievalInput
): Promise<RetrievalResult> {
  const maxResults = input.max_results ?? 50;

  // 1. Expand condition to ontology terms
  const expansion = await expandCondition(input.condition);

  // 2. Build search terms: sanitize to strip apostrophes/hyphens that break PostgREST filters
  const sanitizedCondition = sanitizeTerm(input.condition.toLowerCase());
  const expandedTerms = expansion.aact_condition_strings
    .map(sanitizeTerm)
    .filter((t) => t.length > 3);

  // Use sanitized condition + up to 5 expanded terms (6 total)
  const searchTerms = [sanitizedCondition, ...expandedTerms].slice(0, 6);

  const titleFilter = searchTerms
    .map((t) => `title.ilike.*${t}*,brief_title.ilike.*${t}*,brief_summary.ilike.*${t}*`)
    .join(",");

  // 3. Primary fetch: ILIKE across title / brief_title / brief_summary
  let { data: allTrials, count } = await supabase
    .from("trial_core")
    .select(
      `nct_id, title, brief_title, status, phase, sponsor, brief_summary, condition_cluster,
       trial_eligibility_raw (min_age, max_age, sex, accepts_healthy_volunteers)`,
      { count: "exact" }
    )
    .eq("status", "RECRUITING")
    .or(titleFilter)
    .limit(500);

  // Fallback: extract most diagnostically meaningful single keyword
  if (!allTrials || allTrials.length < 5) {
    const keyword = extractKeyword(input.condition);
    const fallback = await supabase
      .from("trial_core")
      .select(
        `nct_id, title, brief_title, status, phase, sponsor, brief_summary, condition_cluster,
         trial_eligibility_raw (min_age, max_age, sex, accepts_healthy_volunteers)`,
        { count: "exact" }
      )
      .eq("status", "RECRUITING")
      .or(`title.ilike.*${keyword}*,brief_title.ilike.*${keyword}*,brief_summary.ilike.*${keyword}*`)
      .limit(500);
    allTrials = fallback.data ?? allTrials;
    count = fallback.count ?? count;
  }

  const trials = allTrials ?? [];

  // 4. Get site states for location filtering
  let siteNctIds = new Set<string>();
  if (input.location?.state) {
    const { data: sites } = await supabase
      .from("trial_site")
      .select("nct_id")
      .ilike("state", `%${input.location.state}%`)
      .eq("is_recruiting", true);
    siteNctIds = new Set((sites ?? []).map((s) => s.nct_id));
  }

  // 5. Score each trial
  type TrialRow = {
    nct_id: string;
    title: string;
    brief_title: string | null;
    status: string;
    phase: string | null;
    sponsor: string | null;
    brief_summary: string | null;
    condition_cluster: string[];
    trial_eligibility_raw: Array<{
      min_age: string | null;
      max_age: string | null;
      sex: string;
    }> | null;
  };

  const scored = (trials as TrialRow[])
    .map((trial) => {
      const elig = trial.trial_eligibility_raw?.[0] ?? {};
      const flat = { ...trial, ...elig };
      const breakdown = scoreCandidate(
        flat as Record<string, unknown>,
        expansion,
        input,
        siteNctIds.has(trial.nct_id)
      );

      return {
        nct_id: trial.nct_id,
        title: trial.title,
        brief_title: trial.brief_title,
        status: trial.status,
        phase: trial.phase,
        sponsor: trial.sponsor,
        brief_summary: trial.brief_summary,
        condition_cluster: trial.condition_cluster ?? [],
        retrieval_score: Math.min(breakdown.total, 1.0),
        score_breakdown: {
          condition_match: breakdown.condition_match,
          age_eligible: breakdown.age_eligible,
          sex_eligible: breakdown.sex_eligible,
          has_nearby_site: breakdown.has_nearby_site,
        },
      };
    })
    .filter((t) => t.retrieval_score > 0)
    .sort((a, b) => b.retrieval_score - a.retrieval_score)
    .slice(0, maxResults);

  return {
    candidates: scored,
    total_screened: trials.length,
    expansion,
    retrieval_params: input,
  };
}
