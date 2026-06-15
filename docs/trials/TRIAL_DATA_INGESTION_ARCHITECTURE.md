# Trial Data & the Canonical Layer (live ClinicalMatchMate wiring)

**Status:** Current. The repo reads the app's trial store and maintains the canonical/dedup layer on top.

> The earlier version of this doc described ingesting AACT into a repo-owned `trial_core` schema. That standalone path has been **removed** — trial ingestion is owned by the ClinicalMatchMate app, and the layered matcher reads the app's `public.trials`.

## Ownership

- **Trial ingestion → the app.** The ClinicalMatchMate app (project `dnpddhkcmwswmcienbbu`) populates `public.trials` via its own trial-sync (`trial_sync_runs`). This repo does **not** ingest trials.
- **Canonical/dedup layer → this repo.** The layered matcher reads `public.trials`, extracts deterministic binary criteria, and exact-hash dedups them into a canonical set so each distinct criterion is evaluated once and fanned to every sharing trial.

## Trial source: `public.trials`

Read via `normalizeAppTrial` (`lib/matching/layered/normalize.ts`). Relevant columns: `nct_id`, `title`, `status`, `condition`, `phase`, `age_min`/`age_max` (ints — no parsing), `gender`, `inclusion_criteria[]`/`exclusion_criteria[]`, `eligibility_criteria` / `criteria_text`, `location_*`. Patient profiles come from `intake_responses` via `patientFactsFromIntake`.

## Canonical layer (migration `layered_canonical_v02` / `005_layered_canonical.sql`)

```
public.trials ──extract-criteria-batch──▶ trial_criteria_cache   (binary criteria; nct_id-keyed, no FK)
                       └──dedup-batch──▶ canonical_criteria + canonical_criteria_map   (exact-hash dedup)
                                          + canonical_criteria_verdict   (cached LLM verdicts)
diagnostic-measure ──▶ diagnostic_snapshot   (raw→canonical compression, parser coverage)
```

Indexes ship in the migration: `trial_criteria_cache(nct_id, criterion_type, requires_llm_review)`, `canonical_criteria(canonical_hash, criterion_type)`, `canonical_criteria_map(nct_id, canonical_id)`, `canonical_criteria_verdict(patient_facts_hash)`. Dedup is keyed on `nct_id TEXT` with **no FK** (the app's `trials.nct_id` isn't unique). One shared `normalizeCriterionText` (`lib/matching/layered/dedup.ts`) guarantees persisted hashes equal the pilot's.

## Open questions (resolve by measurement)

1. Real dedup compression ratio on the app's trial set (`npm run diagnostic:measure`).
2. Survivor count per patient after deterministic filters (drives LLM batch count).
3. Deterministic parser coverage (% needing no LLM).
