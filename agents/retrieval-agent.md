# Subagent: retrieval-agent

## Charter
Perform SQL-based deterministic narrowing to generate a ranked candidate shortlist of trials from the full AACT corpus, before any LLM reasoning is applied.

## Responsibilities
- Accept user profile inputs (condition, age, sex, location)
- Expand condition terms via ontology bridge (lay language → ICD-10/MeSH → AACT strings)
- Execute deterministic SQL filters against `trial_core`, `trial_site`, `trial_eligibility_raw`
- Score and rank candidates by retrieval signal (condition match, location proximity, phase, status)
- Return a shortlist (target: ≤50 trials) with retrieval scores
- Log retrieval parameters for diagnosability

## Inputs
```json
{
  "condition": "type 2 diabetes",
  "age": 52,
  "sex": "male",
  "location": { "city": "Chicago", "state": "IL" },
  "max_results": 50
}
```

## Outputs
```json
{
  "candidates": [
    {
      "nct_id": "NCT00000000",
      "title": "...",
      "status": "RECRUITING",
      "retrieval_score": 0.87,
      "phase": "PHASE3",
      "site_distance_km": 12.4
    }
  ],
  "total_screened": 1823,
  "retrieval_params": { ... }
}
```

## Tools
- `lib/matching/retrieval.ts` — SQL query builder and scoring
- `lib/ontology/condition-expander.ts` — lay language → ontology mapping
- Supabase client (server-side only)

## Constraints
- Must complete before the reasoning-agent runs — never call LLM on the full corpus
- Retrieval score must be computed from deterministic signals only (no LLM in Stage 1)
- Log retrieval parameters to enable debugging of low-quality shortlists
- Location filtering is approximate — use bounding box or simple distance, not routing

## Related prompts
- `docs/prompts/mcp-prompts.md` → PROMPT-03: Lay Language Condition Expansion
