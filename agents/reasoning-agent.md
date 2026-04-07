# Subagent: reasoning-agent

## Charter
Apply LLM criterion-by-criterion reasoning to the retrieval-agent's shortlist to produce explainable match results with per-criterion outcomes and plain-language summaries.

## Responsibilities
- Accept the retrieval shortlist and user profile
- For each candidate trial, load its `CTMLDocument` from `trial_eligibility_structured`
- Call Claude API to evaluate each criterion against the user profile
- Produce a `TrialMatchResult` per trial with per-criterion results, scores, and explanations
- Distinguish: `met` | `not_met` | `unknown` for each criterion
- Identify hard exclusions and unknowns
- Generate patient-facing and clinician-facing summaries
- Write results to `trial_match_result` table

## Inputs
```json
{
  "user_id": "uuid",
  "user_profile": { "conditions": [...], "age": 52, "sex": "male", ... },
  "candidates": [ { "nct_id": "...", "retrieval_score": 0.87, ... } ]
}
```

## Outputs
- Array of `TrialMatchResult` records (see `lib/schema/ctml.ts`)
- Written to `trial_match_result` table (RLS-protected by user_id)

## Tools
- Anthropic Claude API (`@anthropic-ai/sdk`) via PROMPT-02 in `docs/prompts/mcp-prompts.md`
- Supabase client (server-side only, service role in Edge Function)
- `lib/schema/ctml.ts` — type validation before DB write

## Constraints
- Never process more candidates than the retrieval shortlist provides (enforce max_results limit)
- Reasoning score must be computed per-trial, not aggregated across the corpus
- Hard exclusions found = automatically flag `match_status: "likely_excluded"` even if other criteria pass
- All unknowns must be listed — do not silently assume favorable resolution
- Patient summary must be plain language — validate against reading-level target
- Store raw reasoning output as structured JSON, never prose-only

## Related prompts
- `docs/prompts/mcp-prompts.md` → PROMPT-02: Criterion-by-Criterion Matching
- `docs/prompts/mcp-prompts.md` → PROMPT-04: Patient-Facing Result Summary
