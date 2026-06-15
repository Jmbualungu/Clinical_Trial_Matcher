# Layered Data Layer — Setup & Runbook (live ClinicalMatchMate wiring)

**Status:** Wired into the live ClinicalMatchMate Supabase project `dnpddhkcmwswmcienbbu`.
**Wiring decisions:** (1) the layered matcher **reads the app's existing `public.trials`** (it already has nct_id, int ages, gender, inclusion/exclusion arrays, eligibility text) — no separate `trial_core` store; (2) **the app owns trial ingestion** (its own trial-sync populates `public.trials`); the repo only reads it and builds the canonical/dedup layer on top; (3) the canonical layer is **trial-table-agnostic** (keyed on `nct_id`, no FK) — already applied via migration `layered_canonical_v02`; (4) the runners reuse the tested `lib/matching/layered/` logic.

> The old standalone two-stage matcher (`trial_core` schema, `retrieval.ts`/`reasoning.ts`, AACT loader, eval harness) has been **removed**. The repo now reads only the app's `public.trials` and maintains the canonical/dedup layer.

---

## What this pipeline does (live wiring)

```
app's own trial-sync ──▶ public.trials   (the app populates this)
  → scripts/import/extract-criteria-batch.ts → trial_criteria_cache   (deterministic binary criteria)
  → scripts/import/dedup-batch.ts            → canonical_criteria + canonical_criteria_map  (exact-hash dedup)
  → scripts/diagnostic-measure.ts            → diagnostic_snapshot   (compression + coverage)
```

The matcher logic is already built + tested in `lib/matching/layered/` (`npm run test:layered`). This data layer lets it run over the app's full trial set and caches the canonical set so a criterion is evaluated once and fanned to every sharing trial.

---

## 1. Environment (`.env.local`)

Already created, pointed at the live project. Fill the two placeholder secrets:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://dnpddhkcmwswmcienbbu.supabase.co   # set
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon>                                # set
SUPABASE_SERVICE_ROLE_KEY=REPLACE_ME    # ← Supabase dashboard → Settings → API → service_role
ANTHROPIC_API_KEY=REPLACE_ME            # ← only for live LLM verdicts (pilot runs without it)
```

No AACT credentials are needed in this wiring — the app's trial-sync owns ingestion.

## 2. Migration — already applied

The canonical layer (`trial_criteria_cache`, `canonical_criteria`, `canonical_criteria_map`, `canonical_criteria_verdict`, `ingestion_log`, `diagnostic_snapshot`) was applied to `dnpddhkcmwswmcienbbu` as migration `layered_canonical_v02`. It is additive — no existing app table was changed. (The committed file is `supabase/migrations/005_layered_canonical.sql`.)

## 3. Run the phases

```bash
# (Once public.trials has rows — the app's trial-sync populates it)
npm run extract:criteria -- --limit=1000     # then drop --limit for the full set
npm run dedup:criteria
npm run diagnostic:measure

# Patient pilot (offline structural metrics; --llm for real verdicts):
npm run pilot:layered
npm run pilot:layered -- --from-intake=<intake_responses.id>   # run a real patient profile
```

Each phase writes an `ingestion_log` row and re-runs idempotently (extraction skips trials whose eligibility text is unchanged; dedup/upserts are conflict-safe).

## 4. What to expect

`diagnostic:measure` prints and snapshots:

| Metric | Meaning |
|---|---|
| Trials, eligibility/exclusion coverage | corpus completeness |
| Raw criteria, **routed-to-LLM count** | extractor output + the dedup input set |
| **Canonical criteria** + **compression (routed ÷ canonical)** | the v0.2 headline — one canonical evaluated once, fanned to all sharing trials |
| % classified deterministically | share handled with no LLM |
| Type + parser distribution | which parsers carry the load (informs tuning) |

The exact compression ratio is an open measurement (see `TRIAL_DATA_INGESTION_ARCHITECTURE.md` §10) — report the real number; don't assume a target.

## 5. Troubleshooting

- **"Missing Supabase env"** — populate `.env.local`; every script fails fast with this message rather than a stack trace.
- **AACT connection refused** — confirm outbound `:5432` to `aact-db.ctti-clinicaltrials.org` and that `AACT_DATABASE_URL` has a valid user.
- **Compression looks too low** — inspect `canonical_criteria.normalized_text`; if near-identical criteria aren't collapsing, tune `normalizeCriterionText` in `lib/matching/layered/dedup.ts` (one shared normalizer — do **not** reintroduce a second one).
- **Extraction slow at scale** — it's single-threaded by design; run with `--limit` windows or shard by `nct_id` range across processes.

## 6. Keeping it fresh

The app's own trial-sync keeps `public.trials` current. Re-run the canonical layer after a sync to pick up new/changed trials (extraction skips unchanged ones):

```cron
0 8 * * 1-5   npm run extract:criteria && npm run dedup:criteria
```
