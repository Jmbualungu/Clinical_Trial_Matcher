-- Layered Trial Matcher v0.2 — persistent canonical/dedup data layer.
--
-- Additive only (IF NOT EXISTS); does NOT alter any existing table. Persists
-- extracted binary criteria + the exact-hash canonical set so a criterion is
-- evaluated ONCE and fanned to every sharing trial.
--
-- Trial-table-AGNOSTIC: keyed on `nct_id TEXT` with an index and NO foreign key
-- to any trial table. This lets the layered matcher read whichever trial store
-- it's pointed at — on the live ClinicalMatchMate project it reads the app's
-- `public.trials` (whose `nct_id` is not a unique key, so an FK wouldn't apply).
-- These tables hold non-PHI data: public SELECT on the criteria tables,
-- service-role-only on verdicts/logs (service role bypasses RLS).

-- ============================================================
-- trial_criteria_cache — extracted binary criteria (mirrors BinaryCriterion)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.trial_criteria_cache (
  id                    BIGSERIAL PRIMARY KEY,
  nct_id                TEXT NOT NULL,             -- references the active trial store by nct_id (no FK)
  criteria_version      TEXT NOT NULL DEFAULT 'v0.2',
  source_hash           TEXT NOT NULL,              -- hash of the trial's raw eligibility text
  extracted_at          TIMESTAMPTZ DEFAULT NOW(),

  criterion_id          TEXT NOT NULL,              -- unique within (nct_id, version)
  criterion_type        TEXT NOT NULL,              -- age | sex | pregnancy | condition | ...
  inclusion_or_exclusion TEXT NOT NULL,             -- inclusion | exclusion

  operator              TEXT,
  value                 TEXT,
  unit                  TEXT,

  source_text           TEXT NOT NULL,
  confidence            NUMERIC DEFAULT 0.8,
  parser                TEXT NOT NULL,              -- regex | dictionary | lab_threshold | ctml | structured_field
  hard_filter_allowed   BOOLEAN DEFAULT FALSE,
  requires_llm_review   BOOLEAN DEFAULT FALSE,
  llm_review_reason     TEXT,

  created_at            TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (nct_id, criterion_id, criteria_version)
);

CREATE INDEX IF NOT EXISTS idx_criteria_cache_nct ON public.trial_criteria_cache(nct_id);
CREATE INDEX IF NOT EXISTS idx_criteria_cache_type ON public.trial_criteria_cache(criterion_type);
CREATE INDEX IF NOT EXISTS idx_criteria_cache_llm ON public.trial_criteria_cache(requires_llm_review);

-- ============================================================
-- canonical_criteria — deduplicated criteria (one row per distinct normalized text)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.canonical_criteria (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  criteria_version      TEXT NOT NULL DEFAULT 'v0.2',

  canonical_hash        TEXT NOT NULL,              -- sha256(normalized_text :: version)
  normalized_text       TEXT NOT NULL,
  raw_exemplar_text     TEXT NOT NULL,

  criterion_type        TEXT,
  referenced_fact_fields TEXT[] DEFAULT '{}',       -- patient fields this criterion needs

  first_seen_at         TIMESTAMPTZ DEFAULT NOW(),
  occurrence_count      INTEGER DEFAULT 1,

  UNIQUE (canonical_hash, criteria_version)
);

CREATE INDEX IF NOT EXISTS idx_canonical_hash ON public.canonical_criteria(canonical_hash);
CREATE INDEX IF NOT EXISTS idx_canonical_type ON public.canonical_criteria(criterion_type);

-- ============================================================
-- canonical_criteria_map — N:M canonical ↔ trial criterion
-- ============================================================

CREATE TABLE IF NOT EXISTS public.canonical_criteria_map (
  canonical_id          UUID NOT NULL REFERENCES public.canonical_criteria(id) ON DELETE CASCADE,
  nct_id                TEXT NOT NULL,             -- references the active trial store by nct_id (no FK)
  trial_criterion_id    TEXT NOT NULL,
  PRIMARY KEY (canonical_id, nct_id, trial_criterion_id)
);

CREATE INDEX IF NOT EXISTS idx_canonical_map_nct ON public.canonical_criteria_map(nct_id);
CREATE INDEX IF NOT EXISTS idx_canonical_map_canonical ON public.canonical_criteria_map(canonical_id);

-- ============================================================
-- canonical_criteria_verdict — cached LLM verdicts per (canonical, projected-facts hash)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.canonical_criteria_verdict (
  canonical_id          UUID NOT NULL REFERENCES public.canonical_criteria(id) ON DELETE CASCADE,
  patient_facts_hash    TEXT NOT NULL,              -- sha256(JSON of PROJECTED patient facts)

  status                TEXT NOT NULL,              -- met | not_met | possibly_met | unknown_patient_data
  explanation           TEXT,
  missing_information   TEXT[] DEFAULT '{}',
  confidence            NUMERIC,
  needs_review          BOOLEAN DEFAULT FALSE,

  evaluated_at          TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (canonical_id, patient_facts_hash)
);

CREATE INDEX IF NOT EXISTS idx_verdict_patient ON public.canonical_criteria_verdict(patient_facts_hash);

-- ============================================================
-- ingestion_log — AACT load / sync tracking
-- ============================================================

CREATE TABLE IF NOT EXISTS public.ingestion_log (
  id                    BIGSERIAL PRIMARY KEY,
  source                TEXT NOT NULL,              -- 'aact'
  action                TEXT NOT NULL,              -- full_load | incremental_sync | extract | dedup
  trial_count           INTEGER,
  criteria_count        INTEGER,
  canonical_count       INTEGER,
  status                TEXT NOT NULL,              -- success | failed | running
  error_message         TEXT,
  started_at            TIMESTAMPTZ DEFAULT NOW(),
  completed_at          TIMESTAMPTZ,
  duration_seconds      INTEGER,
  metadata              JSONB
);

CREATE INDEX IF NOT EXISTS idx_ingestion_log_source_status ON public.ingestion_log(source, status, completed_at DESC);

-- ============================================================
-- diagnostic_snapshot — dataset measurement snapshots
-- ============================================================

CREATE TABLE IF NOT EXISTS public.diagnostic_snapshot (
  id                    BIGSERIAL PRIMARY KEY,
  snapshot_date         DATE DEFAULT CURRENT_DATE,

  total_trials              INTEGER,
  trials_with_inclusion     INTEGER,
  trials_with_exclusion     INTEGER,

  total_raw_criteria        INTEGER,
  total_canonical_criteria  INTEGER,
  dedup_compression_ratio   NUMERIC,

  criteria_by_type          JSONB,
  avg_confidence_by_parser  JSONB,
  parser_coverage_pct       JSONB,

  created_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY — public read (non-PHI), service-role writes bypass RLS.
-- Mirrors the pattern in 004_rls_policies.sql for trial_* tables.
-- ============================================================

ALTER TABLE public.trial_criteria_cache ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS trial_criteria_cache_select ON public.trial_criteria_cache;
CREATE POLICY trial_criteria_cache_select ON public.trial_criteria_cache
  FOR SELECT USING (true);

ALTER TABLE public.canonical_criteria ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS canonical_criteria_select ON public.canonical_criteria;
CREATE POLICY canonical_criteria_select ON public.canonical_criteria
  FOR SELECT USING (true);

ALTER TABLE public.canonical_criteria_map ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS canonical_criteria_map_select ON public.canonical_criteria_map;
CREATE POLICY canonical_criteria_map_select ON public.canonical_criteria_map
  FOR SELECT USING (true);

-- canonical_criteria_verdict: cached verdicts — service-role only (no anon policy).
ALTER TABLE public.canonical_criteria_verdict ENABLE ROW LEVEL SECURITY;

-- ingestion_log + diagnostic_snapshot: operational data, no anon read.
ALTER TABLE public.ingestion_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnostic_snapshot ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- GRANTS — public read on the canonical layer (matches 002_grants.sql).
-- ============================================================

GRANT SELECT ON public.trial_criteria_cache TO anon, authenticated;
GRANT SELECT ON public.canonical_criteria TO anon, authenticated;
GRANT SELECT ON public.canonical_criteria_map TO anon, authenticated;
-- canonical_criteria_verdict intentionally NOT granted to anon/authenticated.

-- ============================================================
-- COMMENTS
-- ============================================================

COMMENT ON TABLE public.trial_criteria_cache IS
  'Extracted binary criteria per trial (lib/matching/layered/extractors.ts output). One row per criterion. Keyed on nct_id (no FK; trial store is the app''s public.trials).';
COMMENT ON TABLE public.canonical_criteria IS
  'Exact-hash deduplicated criteria. occurrence_count = how many trials share this normalized text. Hashing matches lib/matching/layered/dedup.ts.';
COMMENT ON TABLE public.canonical_criteria_map IS
  'N:M join: which canonical criteria each trial has. Used to fan one verdict to all sharing trials.';
COMMENT ON TABLE public.canonical_criteria_verdict IS
  'Cached LLM verdicts keyed by (canonical_id, projected-patient-facts hash). Re-running a patient is nearly free.';
