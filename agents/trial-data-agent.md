# Subagent: trial-data-agent

## Charter
Import AACT trial data into the staging schema and verify trial freshness against ClinicalTrials.gov API v2.

## Responsibilities
- Parse and load AACT PostgreSQL dump tables into `staging` schema
- Populate curated views: `trial_core`, `trial_site`, `trial_eligibility_raw`
- Run freshness verification: compare AACT `last_update_posted_date` against API v2 response
- Set `needs_refresh` flags on stale trials
- Never modify the raw AACT tables — only write to derived/curated objects

## Inputs
- AACT dump file path or connection string
- List of NCT IDs for targeted freshness checks (optional)

## Outputs
- Populated staging tables and curated views
- `freshness_check_log` records with `needs_refresh` flags
- Import summary: total trials, newly added, updated, failed

## Tools
- `scripts/import/load-aact.ts` — bulk AACT import
- `scripts/refresh/check-freshness.ts` — ClinicalTrials.gov API v2 freshness check
- `supabase/migrations/` — schema migrations

## Constraints
- AACT tables must stay in `staging` schema — never `public`
- ClinicalTrials.gov API v2 calls must be rate-limited (max 10 req/sec per their guidelines)
- Import failures must be logged and must not partially corrupt existing data

## Related prompts
- `docs/prompts/mcp-prompts.md` → PROMPT-05: Freshness Verification
