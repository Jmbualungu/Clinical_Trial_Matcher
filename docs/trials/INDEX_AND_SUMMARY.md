# Trial Matcher + Data Layer — Index

The layered trial matcher (v0.2) and its scaled AACT data layer, as integrated into this repo.

## Read order

1. **`TRIAL_MATCHER_LAYERED_PLAN.md`** — the matcher architecture spec (deterministic-first → exact-hash dedup → batched LLM). **Already implemented** in `lib/matching/layered/`.
2. **`TRIAL_DATA_INGESTION_ARCHITECTURE.md`** — how the full AACT corpus feeds the matcher (existing curated tables + the `005` canonical layer).
3. **`FULL_PIPELINE_SETUP_GUIDE.md`** — the runbook: env, migration `005`, and the phase commands.

## History

- The matcher logic was adapted from an external "Full 500k Pipeline" package; its duplicate `extractors-index.ts` / `dedup.ts` were **dropped** (the dedup normalizer had a lab-threshold bug that could corrupt clinically distinct criteria), superseded by the tested `lib/matching/layered/`.
- The repo's **old standalone two-stage matcher** (`trial_core` schema, `retrieval.ts`/`reasoning.ts`, eligibility parsers, AACT loader, `/api/match` routes + intake/results UI, eval harness) was **removed**. The repo now reads the app's `public.trials` and maintains the canonical/dedup layer only.

## Code map

| Area | Path |
|---|---|
| Matcher logic (tested) | `lib/matching/layered/{types,normalize,labs,extractors,condition-synonyms,deterministic,dedup,llm-batch,rank,pilot,matcher}.ts` |
| Adaptive secondary intake | `lib/matching/layered/{adaptive,question-bank,adaptive-sim}.ts` |
| LLM cost accounting | `lib/llm/{client,pricing}.ts` (`llmCompleteWithUsage` + `estimateCost`) |
| DB persistence | `lib/matching/layered/persistence.ts` |
| Migration (applied as `layered_canonical_v02`) | `supabase/migrations/005_layered_canonical.sql` |
| Extract / dedup / measure | `scripts/import/extract-criteria-batch.ts`, `scripts/import/dedup-batch.ts`, `scripts/diagnostic-measure.ts` |
| Pilot + tests | `scripts/run-layered-trial-matcher-pilot.ts`, `scripts/test-layered-matcher.ts` |
| Adaptive vs holistic experiment | `scripts/compare-adaptive-vs-holistic.ts` |

## Live wiring

This repo is wired to the live **ClinicalMatchMate** Supabase project `dnpddhkcmwswmcienbbu`. The layered matcher reads the app's existing `public.trials` (the app's own trial-sync populates it); the repo adds the canonical/dedup layer (migration `layered_canonical_v02`, already applied). `.env.local` holds the project URL + anon key; add the `service_role` key to run the scripts.

## Testing the matcher

```bash
npm run demo:fetch          # pull ~60 real recruiting trials from ClinicalTrials.gov → evals/fixtures/demo-trials.json
npm run demo:layered        # run the matcher on them for sample patients (NO DB/secrets) — prints ranked matches
npm run demo:layered -- --llm   # same, but make the real batched LLM call (needs ANTHROPIC_API_KEY)
```

`demo:layered` exercises the full matcher (normalize → deterministic filters + condition relevance → dedup → rank) and prints, per patient, the top condition-relevant matches with explanations and the excluded trials with reasons. Offline, everything lands as `possible_match_missing_info` (soft criteria stay open); `--llm` resolves them and promotes confident ones to `likely_potential_match`.

> Note: dedup-compression and token-reduction read near-zero/negative on ~60 diverse trials — that's expected. The compression thesis is a **scale** property (boilerplate shared across the full corpus); the demo's purpose is to verify *matching behavior* (relevance, exclusions, explanations), not compression.

## Commands

```bash
npm run test:layered        # offline unit assertions (no DB/LLM) — 109 cases
npm run demo:fetch          # pull ~70 real recruiting trials → evals/fixtures/demo-trials.json
npm run demo:layered        # matcher on the fixture: retrieval → tiers/scores → explanations
npm run demo:layered -- --llm --llm-top=5 [--haiku]   # live verdicts (parallel batches, prompt-cached prefix)
npm run validate:matcher    # false-exclusion / recall@50/@20 / precision@10 with Wilson CIs → validation-dashboard.md
npm run compare:adaptive [-- --llm --haiku --top-k=8]  # adaptive vs holistic cost/accuracy/speed → adaptive-vs-holistic.md
# Live, DB-backed (needs SUPABASE_SERVICE_ROLE_KEY + rows in public.trials):
npm run match:live -- [--from-intake=<id>] [--haiku]  # verdict-cache matcher (lookup → batch misses → cache)
npm run extract:criteria && npm run dedup:criteria && npm run diagnostic:measure
```

## Adaptive secondary intake (experiment)

A two-stage alternative to one holistic intake: a short initial form → deterministic pre-screen → a **missing-fact prioritizer** (`adaptive.ts`) reads which patient facts the surviving criteria gate on (via `referenced_fact_fields` + granular biomarker/lab/treatment token extraction), scores them (`affected_trial_count × gating × answerability ÷ burden`, condition-relevance weighted), and a **question bank** (`question-bank.ts`) renders a short targeted secondary form → rerun deterministic + LLM with the high-value facts filled. The LLM runs once, in stage 2.

`compare:adaptive` measures three arms over the demo corpus + 3 fixtures with **real token/$ usage** (`lib/llm/pricing`): HOLISTIC-FULL (all facts), HOLISTIC-GENERIC (one-size intake missing condition-specific facts), ADAPTIVE (top-K targeted). **Findings (live Haiku):** adaptive is the **cheapest** arm in every run (−1.7% vs generic, −3.4% vs full) while asking only ~3.7 questions; accuracy is **parity** with generic live (unknown ≈39%, conf ≈0.24 — Haiku verdict variance dominates on a 70-trial corpus). The deterministic uncertainty win (answered labs resolve criteria the one-shot leaves open) is **clear in the no-LLM run** (adaptive 10.1% vs generic 11.1% unknown) but washes out live; tight-CI accuracy needs a labeled gold set + larger corpus. Speed: a second deterministic pass (~ms); LLM wall-clock is provider-rate-limited (use `batches`). Results → `evals/reports/adaptive-vs-holistic.md`. DB persistence + a live form endpoint are deferred (in-code bank, simulated answers).

## Architecture (closes the CMM target spec)

```
intake → PatientFacts → candidate retrieval (status/age/sex/condition)
  → deterministic hard filters (age/sex/preg/healthy/labs/vitals/scores/condition/administrative)
  → exact-hash dedup of the residue → project facts once
  → verdict cache lookup (canonical_criteria_verdict) → batch ONLY misses (parallel, cached prefix, Sonnet/Haiku)
  → cache verdicts → fan back → 0–100 score + tier + distance + structured explanation
  → "potential match" framing; validation dashboard (recall/precision/false-exclusion + CIs)
```

Scoring tiers (spec §6): 85–100 **strong** "Strong option to discuss" · 65–84 **possible** "May be worth reviewing" · 40–64 **needs_info** "Needs more information" · <40 **unlikely**. Confidence is three-layer: criterion (high/med/low + evidence), trial (tier/status), system (validated metrics with CIs). Never "eligible/qualifies"; unknown patient data never causes exclusion.
