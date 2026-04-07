/**
 * Phase 3 — Stage 2 LLM Reasoning
 *
 * Takes a retrieval shortlist + user profile, loads CTML JSON for each
 * candidate, and runs criterion-by-criterion LLM evaluation to produce
 * a TrialMatchResult per trial.
 */

import Anthropic from "@anthropic-ai/sdk";

let _client: Anthropic | null = null;
function getClient() {
  if (!_client) _client = new Anthropic();
  return _client;
}
import type {
  CTMLDocument,
  CriterionMatchResult,
  TrialMatchResult,
  MatchStatus,
  Criterion,
  CriterionGroup,
} from "@/lib/schema/ctml";
import type { RetrievalCandidate } from "@/lib/matching/retrieval";


export interface UserProfile {
  user_id: string;
  conditions: string[];
  age?: number;
  sex?: string;
  medications?: string[];
  lab_values?: Record<string, string | number>;
  location?: { city?: string; state?: string };
  additional_notes?: string;
}

const REASONING_PROMPT = (
  trial_title: string,
  nct_id: string,
  ctml: CTMLDocument,
  profile: UserProfile
) => `
You are a clinical trial eligibility evaluator. Assess whether this patient may qualify for this trial.

Trial: ${trial_title} (${nct_id})
Ages: ${ctml.min_age_years ?? "any"}–${ctml.max_age_years ?? "any"} | Sex: ${ctml.sex}

Patient profile:
- Conditions: ${profile.conditions.join(", ")}
- Age: ${profile.age ?? "not provided"}
- Sex: ${profile.sex ?? "not provided"}
- Medications: ${profile.medications?.join(", ") ?? "none listed"}
- Additional: ${profile.additional_notes ?? "none"}

Inclusion criteria: ${JSON.stringify(ctml.inclusion.criteria.slice(0, 20))}
Exclusion criteria: ${JSON.stringify(ctml.exclusion.criteria.slice(0, 20))}

Return ONLY valid JSON:
{
  "match_status": "possible_match" | "likely_excluded" | "insufficient_info",
  "reasoning_score": 0.0-1.0,
  "criteria_results": [
    {
      "criterion_id": "inc_001",
      "type": "inclusion",
      "text": "criterion text",
      "result": "met" | "not_met" | "unknown",
      "explanation": "one sentence plain-language explanation",
      "requires_verification": false,
      "confidence": 0.0-1.0
    }
  ],
  "hard_exclusions": ["exc_001"],
  "unknowns": ["inc_003"],
  "patient_summary": "...",
  "clinician_summary": "Clinical summary with specific criteria outcomes."
}

Rules — match_status:
- reasoning_score: 0.0 = clearly excluded, 1.0 = meets all known criteria
- hard_exclusions: criterion IDs where result=not_met AND criterion is a hard exclusion
- If ANY hard exclusion criterion is not met → match_status MUST be "likely_excluded"
- unknowns: criterion IDs where patient data is missing or insufficient to evaluate
- If most inclusion criteria are unknown → match_status should be "insufficient_info"

Rules — patient_summary (STRICT — these are tested automatically):
1. NEVER use "you qualify", "you are eligible", "you will be accepted", "you are accepted", "guaranteed", or "definitely eligible". These are FORBIDDEN.
2. ALWAYS include at least one of: "may qualify", "might qualify", "could qualify", "speak with", "talk to", "consult", "contact", "screening", or "more information". This phrase is REQUIRED in every summary regardless of match status.
3. If there are any unknowns, acknowledge them (e.g., "Some information like [X] would need to be confirmed").
4. Always end with a concrete next step (e.g., "Speak with your doctor", "Contact the research team", "Consult a specialist").
5. Use plain English only — NO unexplained abbreviations or medical jargon. Spell out or briefly explain any technical term (e.g., write "a protein marker (PSMA)" not just "PSMA"; write "a disability scale score" not "EDSS score").
6. Keep it 2–4 sentences. Do not repeat the trial title or NCT ID.

Output ONLY the JSON.
`.trim();

function flattenCriteria(group: CriterionGroup): Criterion[] {
  const results: Criterion[] = [];
  for (const item of group.criteria) {
    if ("criteria" in item) {
      results.push(...flattenCriteria(item));
    } else {
      results.push(item as Criterion);
    }
  }
  return results;
}

export async function reasonCandidate(
  candidate: RetrievalCandidate,
  ctml: CTMLDocument,
  profile: UserProfile
): Promise<Omit<TrialMatchResult, "user_id" | "created_at">> {
  try {
    const message = await getClient().messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: REASONING_PROMPT(
            candidate.title,
            candidate.nct_id,
            ctml,
            profile
          ),
        },
      ],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in reasoning response");

    const parsed = JSON.parse(jsonMatch[0]) as {
      match_status: MatchStatus;
      reasoning_score: number;
      criteria_results: CriterionMatchResult[];
      hard_exclusions: string[];
      unknowns: string[];
      patient_summary: string;
      clinician_summary?: string;
    };

    return {
      nct_id: candidate.nct_id,
      retrieval_score: candidate.retrieval_score,
      reasoning_score: parsed.reasoning_score ?? 0,
      final_rank: undefined,
      match_status: parsed.match_status ?? "insufficient_info",
      criteria_results: parsed.criteria_results ?? [],
      hard_exclusions: parsed.hard_exclusions ?? [],
      unknowns: parsed.unknowns ?? [],
      patient_summary: parsed.patient_summary ?? "",
      clinician_summary: parsed.clinician_summary,
    };
  } catch (err) {
    console.error(`[reasoning] ${candidate.nct_id}:`, (err as Error).message);
    // Graceful fallback — return insufficient_info with no criteria results
    return {
      nct_id: candidate.nct_id,
      retrieval_score: candidate.retrieval_score,
      reasoning_score: 0,
      match_status: "insufficient_info",
      criteria_results: [],
      hard_exclusions: [],
      unknowns: flattenCriteria(ctml.inclusion).map((c) => c.id),
      patient_summary:
        "We were unable to fully evaluate your eligibility for this trial. Please contact the trial coordinator for more information.",
    };
  }
}
