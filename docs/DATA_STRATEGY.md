# Data Strategy — Comprehensive Coverage, Lean Stack

**Goal**: cover ~95% of recruiting clinical trials worldwide using **two free primary sources**, with parse and ops costs under $300/month. No commercial licensing, no per-call API pricing, no third worker service.

**Last updated**: 2026-05-12

---

## TL;DR

| | |
|---|---|
| Sources | **AACT** (CTTI Postgres mirror) + **WHO ICTRP** (weekly XML bulk) |
| Coverage | ~95% of recruiting trials worldwide |
| One-time parse cost | ~$1.5-2.5k (Haiku-first strategy below) |
| Monthly cost | ~$50-150 (Supabase paid tier + ongoing parse) |
| Infrastructure | Single Vercel project + Supabase. **No separate worker services.** |
| Engineering effort | ~1 week for ICTRP ingest + parse-cost optimizations |

---

## 1. Why two sources is enough

A subtle but important fact: **trials that span multiple countries typically register in all required registries simultaneously**. A Pfizer Phase 3 oncology trial runs in 25 countries — it has a single NCT (ClinicalTrials.gov), an EU CTIS number, and 1-2 national registry IDs. WHO ICTRP aggregates all 17 primary registries, so almost any trial that's *not* in AACT is in ICTRP. Adding NCI / ISRCTN / EUCTR / CTIS as direct integrations buys ~3-5% extra coverage at significant engineering cost.

**Net**: AACT + ICTRP = ~95% coverage. The remaining 5% are:
- Trials only in non-WHO-affiliated regional registries (rare; mostly observational studies, not interventional)
- Sponsor-internal trials not yet at registry registration phase
- Some early-phase Chinese trials with ChiCTR access friction

These are acceptable gaps for a patient-facing matcher.

---

## 2. The lean architecture

```
                    ┌─────────────────────────────────┐
                    │  Vercel Cron                    │
                    │                                 │
                    │  ┌─────────────────────────┐    │
   AACT pg ─────────┼─►│ daily-aact-delta        │    │
   (free, public)   │  │ (queries last_update    │    │
                    │  │  > N hours, upserts)    │    │
                    │  └────────────┬────────────┘    │
                    │               │                 │
                    │  ┌─────────────────────────┐    │
   ICTRP XML ───────┼─►│ weekly-ictrp-refresh    │    │
   (free download)  │  │ (parses XML, upserts    │    │
                    │  │  non-NCT trials)        │    │
                    │  └────────────┬────────────┘    │
                    │               │                 │
                    │  ┌────────────▼────────────┐    │
                    │  │ daily-parse-pending     │    │
                    │  │ (CTML parse for new/    │    │
                    │  │  changed trials,        │    │
                    │  │  Haiku-first)           │    │
                    │  └────────────┬────────────┘    │
                    └───────────────┼─────────────────┘
                                    ▼
                          ┌──────────────────┐
                          │  Supabase        │
                          │  (single DB)     │
                          └──────────────────┘
```

Everything runs as Vercel cron functions. No Fly.io, no Railway, no separate workers. Vercel's free tier handles cron functions up to 60s execution; paid tier ($20/mo) extends to 300s — which is enough for daily AACT delta. The weekly ICTRP refresh fits in a single 300s execution window by streaming the XML rather than loading it all into memory.

---

## 3. Source 1 — AACT (already implemented)

**Status**: code complete at [scripts/import/load-aact.ts](../scripts/import/load-aact.ts); blocked on credential reset.

What it does:
- Connects to `aact-db.ctti-clinicaltrials.org:5432` over standard Postgres protocol
- Queries `ctgov.studies` filtered to `RECRUITING` status
- Joins to `ctgov.facilities`, `ctgov.eligibilities`, `ctgov.brief_summaries`
- Upserts into our `trial_core`, `trial_site`, `trial_eligibility_raw`

What to add for the lean strategy:
- **Convert to delta sync**: query `WHERE last_update_posted_date > NOW() - INTERVAL '36 hours'` so daily runs only touch changed rows. Full refresh once a week as a safety net.
- **Source tagging**: add `source = 'AACT'` so we can attribute every row.

Cron: daily at 06:00 UTC (AACT updates nightly).

---

## 4. Source 2 — WHO ICTRP weekly XML (new)

WHO ICTRP publishes a weekly bulk download containing every trial from its 17 affiliated primary registries. Free, no auth, no API quota.

**Endpoint**: https://trialsearch.who.int/Default.aspx → "Full Data Export" link. The downloadable file is a ZIP containing one large XML (~200-300 MB).

**What it contains**:
```xml
<Trial>
  <TrialID>NCT05123456</TrialID>              <!-- often cross-registered to AACT -->
  <SecondaryID>2020-006272-15</SecondaryID>   <!-- EUCTR number -->
  <Public_title>...</Public_title>
  <Scientific_title>...</Scientific_title>
  <Source_Register>EU Clinical Trials Register</Source_Register>
  <Recruitment_Status>Recruiting</Recruitment_Status>
  <Inclusion_Criteria>...</Inclusion_Criteria>
  <Exclusion_Criteria>...</Exclusion_Criteria>
  <Countries>France;Germany;Italy</Countries>
  ...
</Trial>
```

**Implementation** — `scripts/import/load-ictrp.ts`:
1. Stream-download the ZIP from WHO (one HTTP call).
2. Unzip and stream-parse the XML (use `sax` or `node-xml-stream` to avoid loading 300MB into memory).
3. For each `<Trial>` element:
   - If `TrialID` starts with `NCT` and that NCT already exists in our `trial_core`, skip (AACT is authoritative).
   - Otherwise, treat as new ICTRP-sourced trial:
     - Mint a stable ID: `'ICTRP-' + cleaned TrialID` (e.g., `'ICTRP-ISRCTN12345678'`).
     - Map fields → `trial_core` schema.
     - Set `source = 'ICTRP'` and `source_id = original TrialID`.
4. Skip trials with `Recruitment_Status != 'Recruiting'` (drops dataset by ~80%, keeps ~30-50k non-AACT recruiting trials).
5. Upsert in batches of 500.

Cron: weekly Sunday 02:00 UTC (ICTRP refreshes every Sunday).

**Net additions**: ~30-50k recruiting trials not in AACT. Mostly EU, India, China, Japan.

---

## 5. Cost-optimization — three strategies that cut parse cost 60%+

### 5.1 Haiku-first parsing (biggest win)

Current parser uses `claude-sonnet-4-6` at $3/MTok input + $15/MTok output. A typical eligibility parse is ~3000 input + 1500 output tokens = $0.03/parse.

Switch to **Haiku 4.5** at $0.80/MTok input + $4/MTok output. Same parse = $0.008/parse — **~70% cheaper**. Quality drops for very complex multi-cohort trials but is fine for ~85% of cases.

**Strategy**: Haiku first; if `parse_confidence === 'low'` or extraction fails, retry with Sonnet. End up paying Sonnet rates on only ~15% of trials.

Effective per-trial cost: `0.85 × $0.008 + 0.15 × $0.03 = $0.011`. For 130k trials: **~$1.4k vs $3.9k**.

Implementation: 8-line change in [lib/parsers/eligibility-parser.ts](../lib/parsers/eligibility-parser.ts).

### 5.2 Hash-based dedup

Many trials are cross-registered with identical or near-identical eligibility text. AACT + ICTRP overlap on ~30% of trials.

Before parsing, hash the raw eligibility text (SHA-256). Maintain `eligibility_hash → ctml_json` cache. If a new trial's hash matches an existing parse, copy the CTML (with updated NCT) — skip the API call.

Expected savings: 20-30% of parse calls. Combined with Haiku-first: **~$1.0-1.2k total upfront**.

### 5.3 (Optional v0 alternative) Skip pre-parsing entirely

The reasoning route at `/api/match/reason` currently loads `trial_eligibility_structured` for each candidate. If empty, it calls `parseEligibility()` on the fly. That fallback **already works** — the app degrades gracefully.

For a real v0 launch with low query volume (<1k queries/month), skipping the upfront parse and letting reasoning lazy-parse on first hit costs less in absolute terms:
- Upfront: $0
- Per query: ~$0.05 × 10 trials = $0.50/query
- 1000 queries/month: $500/month

Break-even with batch parsing: ~8k queries.

**Recommended phasing**: Lazy parsing for first 30 days post-launch. Once query volume justifies it (~5k queries/month sustained), switch to batch parsing.

---

## 6. Schema evolution — make `trial_core` multi-source

Current PK is `nct_id`. Breaks when ICTRP gives us non-NCT trials. Two options — I recommend Option 1.

### Option 1 (recommended) — Source-keyed primary key

```sql
-- Migration 005: multi-source schema
ALTER TABLE public.trial_core RENAME COLUMN nct_id TO source_id;

ALTER TABLE public.trial_core
  ADD COLUMN source TEXT NOT NULL DEFAULT 'AACT';

ALTER TABLE public.trial_core
  DROP CONSTRAINT trial_core_pkey,
  ADD PRIMARY KEY (source, source_id);

-- Update foreign keys
ALTER TABLE public.trial_site ADD COLUMN source TEXT NOT NULL DEFAULT 'AACT';
ALTER TABLE public.trial_site DROP CONSTRAINT trial_site_nct_id_fkey;
ALTER TABLE public.trial_site
  ADD CONSTRAINT trial_site_source_fk
  FOREIGN KEY (source, nct_id) REFERENCES public.trial_core(source, source_id);
-- ... same for trial_eligibility_raw, trial_eligibility_structured

-- Cross-registry mapping (when same trial appears in 2+ registries)
CREATE TABLE public.trial_xref (
  primary_source     TEXT NOT NULL,
  primary_source_id  TEXT NOT NULL,
  alias_registry     TEXT NOT NULL,  -- 'EUCTR' | 'ISRCTN' | 'CTRI' | 'ChiCTR' | ...
  alias_id           TEXT NOT NULL,
  PRIMARY KEY (alias_registry, alias_id),
  FOREIGN KEY (primary_source, primary_source_id)
    REFERENCES public.trial_core(source, source_id) ON DELETE CASCADE
);
```

### Option 2 — Keep nct_id, mint synthetic NCT-likes (faster but uglier)

For ICTRP trials without an NCT, mint `'ICTRP-' + cleanedId` and store in `nct_id`. Less invasive but creates noise in the primary key namespace.

---

## 7. Ingest reliability + idempotency

Both ingest workers must be:

- **Idempotent**: re-running shouldn't duplicate rows. Always `UPSERT` on `(source, source_id)`.
- **Resumable**: if the worker crashes mid-batch, the next run picks up where it left off. Use a `freshness_checkpoint` table:

```sql
CREATE TABLE public.ingest_checkpoint (
  source TEXT PRIMARY KEY,
  last_completed_at TIMESTAMPTZ,
  last_seen_source_timestamp TIMESTAMPTZ,
  rows_processed_last_run INTEGER,
  notes TEXT
);
```

- **Observable**: log row counts to Sentry as breadcrumbs; alert if a daily run inserts 0 rows or >2x its usual volume.

---

## 8. Phased rollout

### Phase 6a — Unblock AACT (this week)
- Reset AACT password (you, ~2 min)
- Run `npm run import:aact` end-to-end — pulls ~50-70k US-recruiting trials
- Spot-check 5-10 random trials against ClinicalTrials.gov web UI to verify mapping

### Phase 6b — Haiku-first parser (this week)
- Update `lib/parsers/eligibility-parser.ts` to try Haiku first, fall back to Sonnet on low-confidence
- Add hash-based dedup (skip parse if text hash already mapped to a CTML)
- Re-run seed:demo to verify quality didn't regress on the 15 gold cases

### Phase 6c — Schema migration to multi-source (week 2)
- Write migration 005 (Option 1 above)
- Update [lib/matching/retrieval.ts](../lib/matching/retrieval.ts) to query by `(source, source_id)` or fall back when source filter omitted
- No URL changes (NCT IDs still work; ICTRP IDs route through the same surface)

### Phase 6d — ICTRP ingest worker (week 2)
- New file: `scripts/import/load-ictrp.ts`
- Vercel cron config: `vercel.json` with `crons: [{ path: "/api/cron/ictrp-refresh", schedule: "0 2 * * 0" }]`
- Sentry breadcrumb on completion: `{ source: 'ICTRP', rows_processed: N }`

### Phase 6e — Daily AACT delta cron (week 2)
- Convert one-shot import script to delta-mode
- Vercel cron: daily 06:00 UTC

### Phase 6f — Monitoring + dashboard (week 3)
- Simple admin route at `/_internal/ingest-status` (gated to admin email allowlist) showing:
  - Row counts per source per day for the last 30 days
  - Last successful run per source
  - Failed parse counts
- Sentry alerts: 0-row runs or 5x volume anomalies

---

## 9. Cost forecast

### One-time
| Item | Cost |
|---|---|
| AACT full import (network + storage only) | $0 |
| ICTRP first XML refresh | $0 |
| Initial CTML parse with Haiku-first + dedup | ~$1.0-1.5k |
| Engineering | ~1 week of effort |

### Monthly recurring
| Item | Cost |
|---|---|
| Supabase Pro tier (needed for >500MB storage) | $25 |
| Vercel Pro tier (needed for >60s cron) | $20 (or $0 if you stay under limits) |
| Ongoing CTML parse (new + changed trials) | $50-100 |
| Anthropic reasoning calls (variable by traffic) | $0-200 |
| Sentry free tier | $0 |
| **Total** | **~$100-350/month** |

For comparison, the equivalent commercial source (Clarivate Cortellis) starts at $50,000/year.

---

## 10. What this strategy explicitly does NOT cover

Worth being honest about gaps:

- **Trials not yet at registry phase**: pre-registration sponsor-internal pipelines (e.g., Phase 1 trials still in IND prep). Not available in any free source. Commercial sources have this.
- **Withdrawn-without-result trials**: ICTRP can be stale on withdrawn statuses for 2-4 weeks. We default to AACT's status where both registries have the trial.
- **Chinese trials with restricted ChiCTR access**: ICTRP includes the metadata, but full eligibility text is sometimes only on ChiCTR (which has uneven availability outside China). We accept the gap.
- **Industry-sponsored trials in observational/registry phases**: typically only in industry intelligence sources.
- **Real-time enrollment status**: registries lag by days to weeks. A trial showing "recruiting" might have just hit its enrollment cap. Solution: always link out to ClinicalTrials.gov so users see the current state.

These gaps would each cost $20k+/year of commercial data or 2+ weeks of engineering to close. For an MVP and v1, the trade-off is correct: ship with 95% coverage now, expand on signal.

---

## 11. Open questions before implementing

- **Compute budget**: Vercel Pro at $20/mo or do we want to host workers on a dedicated VM/Fly instance for $5/mo? Vercel is simpler; Fly is cheaper at scale.
- **AACT in Supabase or external?**: We could mirror AACT into our Supabase project, OR query it directly from `/api/match/retrieve` (read-only against CTTI's public pg). Mirroring is more reliable and faster (~200ms vs ~800ms) but adds storage cost. Current code mirrors — keep that.
- **What to do with Phase 1 trials**: usually small (10-30 patients) and very location-specific. Some matchers exclude them entirely. Worth flagging in the UI either way.

---

## 12. Open-source / no-LLM alternatives (considered + rejected)

For completeness, I considered the following and concluded they're not worth it:

1. **Local Llama/Mistral for parsing**: saves $1-1.5k upfront but adds GPU infra, slower throughput (~10x), and parse quality drops noticeably for complex trials. Wait until Anthropic costs are >$1k/month to revisit.

2. **Skip CTML parsing, raw-text reasoning**: viable for v0 (see §5.3). Worth doing temporarily during the credit-shortage period. Switch to batch parsing once query volume justifies.

3. **Manual curation**: 130k trials × 30s/review = 1,083 person-hours. Not realistic.

4. **Scraping ClinicalTrials.gov web UI**: violates TOS; AACT exists for exactly this reason.

---

*End of strategy. Implementation tickets and concrete code changes will land in `scripts/import/load-ictrp.ts` and migration 005 once we choose to proceed.*
