# MCP Prompt Library — ClinicalMatchMate

> Reusable prompt templates for Claude-powered operations. Each entry specifies: purpose, inputs, outputs, schema expectations, and failure handling.

---

## PROMPT-01: Parse Eligibility Criteria

**Purpose:** Transform raw eligibility text from AACT into a CTML-inspired JSON structure.

**Input:**
```json
{
  "nct_id": "NCT00000000",
  "raw_criteria_text": "<full eligibility section text>",
  "min_age": "18 Years",
  "max_age": "65 Years",
  "sex": "ALL"
}
```

**Output:** CTML-inspired JSON (see `lib/schema/ctml.ts`)

**Prompt template:**
```
You are a clinical trial eligibility parser. Given the raw eligibility criteria text below, produce a structured JSON representation following the CTML schema.

Rules:
- Preserve all nested bullet hierarchy
- Separate inclusion from exclusion criteria
- Mark each criterion as hard_exclusion, soft_preference, or conditional
- If a criterion depends on a lab value or clinical measurement, flag it as requires_verification: true
- If text is ambiguous, set parse_confidence: "low" and include a note
- Output must be valid JSON — no prose

NCT ID: {{nct_id}}
Min Age: {{min_age}} | Max Age: {{max_age}} | Sex: {{sex}}

Raw criteria:
{{raw_criteria_text}}
```

**Failure handling:** If output is not valid JSON, retry once with explicit schema reminder. If still invalid, set `parse_confidence: "failed"` and store raw text only.

---

## PROMPT-02: Criterion-by-Criterion Matching

**Purpose:** Evaluate a user profile against a parsed CTML eligibility structure and produce a match result with explanations.

**Input:**
```json
{
  "nct_id": "NCT00000000",
  "trial_title": "...",
  "ctml_json": { ... },
  "user_profile": {
    "conditions": ["type 2 diabetes"],
    "age": 52,
    "sex": "male",
    "medications": ["metformin"],
    "location": "Chicago, IL"
  }
}
```

**Output:**
```json
{
  "nct_id": "NCT00000000",
  "match_status": "possible_match" | "likely_excluded" | "insufficient_info",
  "reasoning_score": 0.0-1.0,
  "criteria_results": [
    {
      "criterion_id": "inc_001",
      "type": "inclusion",
      "text": "...",
      "result": "met" | "not_met" | "unknown",
      "explanation": "...",
      "requires_verification": false
    }
  ],
  "hard_exclusions": [...],
  "unknowns": [...],
  "summary": "Plain-language summary for patient display"
}
```

**Prompt template:**
```
You are a clinical trial eligibility reasoning assistant. Evaluate whether the user profile below meets the eligibility criteria for this trial.

For each criterion:
1. State whether it is met, not_met, or unknown based on the user profile
2. Write a one-sentence plain-language explanation
3. Flag any criterion that requires clinical verification (lab values, imaging, etc.)

Trial: {{trial_title}} ({{nct_id}})
Eligibility structure: {{ctml_json}}
User profile: {{user_profile}}

Output valid JSON matching the CriteriaMatchResult schema.
```

**Failure handling:** If reasoning score cannot be computed (all unknowns), return `match_status: "insufficient_info"` with a list of what information is needed.

---

## PROMPT-03: Lay Language Condition Expansion

**Purpose:** Expand a patient-entered condition phrase to canonical ICD-10 and MeSH terms for SQL retrieval.

**Input:** `"type 2 diabetes"` (free text)

**Output:**
```json
{
  "original": "type 2 diabetes",
  "icd10_codes": ["E11", "E11.9"],
  "mesh_terms": ["Diabetes Mellitus, Type 2"],
  "aact_condition_strings": ["type 2 diabetes", "T2DM", "diabetes mellitus type 2"],
  "expansion_confidence": "high"
}
```

**Failure handling:** If condition is unrecognized, return `expansion_confidence: "low"` and pass original string to SQL ILIKE search as fallback.

---

## PROMPT-04: Patient-Facing Result Summary

**Purpose:** Generate a plain-language summary of a match result for patient display.

**Input:** Full `CriteriaMatchResult` JSON from PROMPT-02

**Rules:**
- 3rd grade reading level target
- No jargon — translate all medical terms
- Lead with what the patient CAN do (potential eligibility)
- Clearly state what information is missing or needs verification
- Do not overstate certainty — use "you may qualify" not "you qualify"
- End with a recommended next step (contact coordinator, ask doctor, etc.)

---

## PROMPT-05: Freshness Verification

**Purpose:** Check whether a trial's data in AACT is still current against ClinicalTrials.gov API v2.

**Input:** `nct_id`, `last_aact_update_date`

**Logic:**
1. Call ClinicalTrials.gov API v2: `GET /studies/{nct_id}?fields=protocolSection.statusModule`
2. Compare `lastUpdatePostDate` to `last_aact_update_date`
3. If API shows changes after AACT date, flag `needs_refresh: true`

**Output:**
```json
{
  "nct_id": "NCT00000000",
  "api_last_update": "2026-03-15",
  "aact_last_update": "2026-02-01",
  "needs_refresh": true,
  "current_status": "RECRUITING"
}
```
