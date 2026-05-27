/**
 * Ontology bridge — maps patient-entered plain language conditions
 * to ICD-10 codes, MeSH terms, and AACT-compatible condition strings
 * for use in SQL retrieval queries.
 */

import { llmComplete } from "@/lib/llm/client";

export interface ConditionExpansion {
  original: string;
  icd10_codes: string[];
  mesh_terms: string[];
  aact_condition_strings: string[];
  expansion_confidence: "high" | "medium" | "low";
}

const EXPANSION_PROMPT = (condition: string) => `
You are a clinical terminology expert. Expand the patient-entered condition below into structured medical terminology for database search.

Patient-entered condition: "${condition}"

Return ONLY valid JSON with this exact shape:
{
  "icd10_codes": ["E11", "E11.9"],
  "mesh_terms": ["Diabetes Mellitus, Type 2"],
  "aact_condition_strings": ["type 2 diabetes", "T2DM", "diabetes mellitus type 2", "non-insulin dependent diabetes"],
  "expansion_confidence": "high"
}

Rules:
- icd10_codes: top-level and specific codes, max 5
- mesh_terms: canonical MeSH headings only, max 5
- aact_condition_strings: common strings actually used in ClinicalTrials.gov condition fields, lowercase, max 8
- expansion_confidence: "high" if condition is clear, "medium" if ambiguous, "low" if unrecognized
- Output ONLY the JSON object, no prose
`.trim();

// Simple in-memory cache to avoid redundant API calls within a session
const cache = new Map<string, ConditionExpansion>();

export async function expandCondition(
  condition: string
): Promise<ConditionExpansion> {
  const key = condition.toLowerCase().trim();
  if (cache.has(key)) return cache.get(key)!;

  try {
    const text = await llmComplete({
      messages: [{ role: "user", content: EXPANSION_PROMPT(condition) }],
      maxTokens: 512,
      json: true,
    });

    // Extract the JSON object even if the model wraps it in prose/fences.
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in expansion response");
    const parsed = JSON.parse(jsonMatch[0]) as Omit<ConditionExpansion, "original">;

    const result: ConditionExpansion = { original: condition, ...parsed };
    cache.set(key, result);
    return result;
  } catch {
    // Fallback: pass the original string through for ILIKE search
    const fallback: ConditionExpansion = {
      original: condition,
      icd10_codes: [],
      mesh_terms: [],
      aact_condition_strings: [condition.toLowerCase()],
      expansion_confidence: "low",
    };
    cache.set(key, fallback);
    return fallback;
  }
}
