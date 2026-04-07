/**
 * Phase 3 — Eligibility Parser
 *
 * Transforms raw eligibility text from AACT into a CTML-inspired JSON
 * structure with nested boolean logic, criterion classification, and
 * cohort hierarchy.
 */

import Anthropic from "@anthropic-ai/sdk";
import type {
  CTMLDocument,
  Criterion,
  CriterionGroup,
  ParseConfidence,
} from "@/lib/schema/ctml";

let _client: Anthropic | null = null;
function getClient() {
  if (!_client) _client = new Anthropic();
  return _client;
}

const PARSER_VERSION = "1.0.0";

const PARSE_PROMPT = (
  nct_id: string,
  raw_text: string,
  min_age: string | null,
  max_age: string | null,
  sex: string
) => `
You are a clinical trial eligibility parser. Transform the raw eligibility criteria below into structured JSON.

Trial: ${nct_id}
Min Age: ${min_age ?? "Not specified"} | Max Age: ${max_age ?? "Not specified"} | Sex: ${sex}

Raw eligibility criteria:
${raw_text}

Return ONLY valid JSON with this exact structure:
{
  "parse_confidence": "high" | "medium" | "low",
  "parse_notes": "optional note if ambiguous or hierarchy was lost",
  "inclusion": {
    "operator": "AND",
    "criteria": [
      {
        "id": "inc_001",
        "type": "inclusion",
        "hardness": "hard" | "soft" | "conditional",
        "text": "original criterion text",
        "normalized_text": "cleaned version",
        "requires_verification": true | false,
        "icd10_codes": [],
        "mesh_terms": []
      }
    ]
  },
  "exclusion": {
    "operator": "AND",
    "criteria": [
      {
        "id": "exc_001",
        "type": "exclusion",
        "hardness": "hard" | "soft" | "conditional",
        "text": "original criterion text",
        "normalized_text": "cleaned version",
        "requires_verification": true | false,
        "icd10_codes": [],
        "mesh_terms": []
      }
    ]
  },
  "cohorts": []
}

Rules:
- Separate inclusion from exclusion criteria
- Assign sequential IDs: inc_001, inc_002 ... exc_001, exc_002 ...
- hardness: "hard" = absolute disqualifier, "soft" = preferred but flexible, "conditional" = depends on a test/value
- requires_verification: true if criterion needs lab values, imaging, biopsy, or clinical measurement
- If criteria have cohort-specific subsections (Arm A / Arm B etc), populate cohorts array
- If text is ambiguous, set parse_confidence "low" and note the issue
- Output ONLY the JSON object
`.trim();

function parseAgeYears(ageStr: string | null): number | null {
  if (!ageStr) return null;
  const match = ageStr.match(/(\d+)\s*(year|yr)/i);
  if (match) return parseInt(match[1]);
  const monthMatch = ageStr.match(/(\d+)\s*month/i);
  if (monthMatch) return Math.floor(parseInt(monthMatch[1]) / 12);
  return null;
}

function normalizeSex(sex: string): CTMLDocument["sex"] {
  const s = sex?.toUpperCase();
  if (s === "MALE") return "MALE";
  if (s === "FEMALE") return "FEMALE";
  return "ALL";
}

function emptyGroup(type: "inclusion" | "exclusion"): CriterionGroup {
  return { operator: "AND", criteria: [] };
}

function buildFallback(
  nct_id: string,
  raw_text: string,
  min_age: string | null,
  max_age: string | null,
  sex: string,
  notes: string
): CTMLDocument {
  return {
    nct_id,
    parser_version: PARSER_VERSION,
    parse_confidence: "failed",
    parsed_at: new Date().toISOString(),
    min_age_years: parseAgeYears(min_age) ?? undefined,
    max_age_years: parseAgeYears(max_age) ?? undefined,
    sex: normalizeSex(sex),
    accepts_healthy_volunteers: false,
    inclusion: emptyGroup("inclusion"),
    exclusion: emptyGroup("exclusion"),
    parse_notes: notes,
  };
}

export async function parseEligibility(params: {
  nct_id: string;
  raw_criteria_text: string | null;
  min_age: string | null;
  max_age: string | null;
  sex: string;
  accepts_healthy_volunteers: boolean;
}): Promise<CTMLDocument> {
  const { nct_id, raw_criteria_text, min_age, max_age, sex, accepts_healthy_volunteers } = params;

  if (!raw_criteria_text || raw_criteria_text.trim().length < 20) {
    return buildFallback(nct_id, "", min_age, max_age, sex, "No eligibility text available");
  }

  // Truncate very long criteria to avoid token limits (keep first 6000 chars)
  const truncated = raw_criteria_text.slice(0, 6000);

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const message = await getClient().messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 4096,
        messages: [
          {
            role: "user",
            content: PARSE_PROMPT(nct_id, truncated, min_age, max_age, sex),
          },
        ],
      });

      const text =
        message.content[0].type === "text" ? message.content[0].text : "";

      // Extract JSON from response (strip any markdown fences)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON found in response");

      const parsed = JSON.parse(jsonMatch[0]) as {
        parse_confidence: ParseConfidence;
        parse_notes?: string;
        inclusion: CriterionGroup;
        exclusion: CriterionGroup;
        cohorts?: CTMLDocument["cohorts"];
      };

      return {
        nct_id,
        parser_version: PARSER_VERSION,
        parse_confidence: parsed.parse_confidence ?? "medium",
        parsed_at: new Date().toISOString(),
        min_age_years: parseAgeYears(min_age) ?? undefined,
        max_age_years: parseAgeYears(max_age) ?? undefined,
        sex: normalizeSex(sex),
        accepts_healthy_volunteers,
        inclusion: parsed.inclusion ?? emptyGroup("inclusion"),
        exclusion: parsed.exclusion ?? emptyGroup("exclusion"),
        cohorts: parsed.cohorts,
        parse_notes: parsed.parse_notes,
      };
    } catch (err) {
      if (attempt === 2) {
        return buildFallback(
          nct_id, raw_criteria_text, min_age, max_age, sex,
          `Parser failed after 2 attempts: ${(err as Error).message}`
        );
      }
      // Retry
      await new Promise((r) => setTimeout(r, 1000));
    }
  }

  return buildFallback(nct_id, raw_criteria_text, min_age, max_age, sex, "Unexpected parser exit");
}
