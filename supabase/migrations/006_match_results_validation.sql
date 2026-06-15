-- Layered matcher v0.2 — match output + validation tables (spec §8, §C, §Phase 5).
--
-- Additive only (IF NOT EXISTS). Persists per-patient match results and the
-- labeled validation set used to compute the system-level confidence metrics
-- (false-exclusion, recall@K, precision@10). Non-PHI: patients are referenced
-- only by a projected-facts hash. Service-role writes; RLS on, no anon read.

-- ============================================================
-- match_runs — one row per matcher invocation for a patient
-- ============================================================

CREATE TABLE IF NOT EXISTS public.match_runs (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  profile_id           TEXT,                       -- label / intake reference (no PHI)
  patient_facts_hash   TEXT,
  model                TEXT,
  candidate_count      INTEGER,
  survivor_count       INTEGER,
  excluded_count       INTEGER,
  llm_batches          INTEGER,
  cache_hits           INTEGER,
  cache_misses         INTEGER,
  metadata             JSONB
);

-- ============================================================
-- match_results — one row per ranked trial in a run
-- ============================================================

CREATE TABLE IF NOT EXISTS public.match_results (
  id                   BIGSERIAL PRIMARY KEY,
  run_id               UUID NOT NULL REFERENCES public.match_runs(id) ON DELETE CASCADE,
  nct_id               TEXT NOT NULL,
  trial_level_result   TEXT,                       -- excluded | possible_match_missing_info | ...
  tier                 TEXT,                       -- strong | possible | needs_info | unlikely
  score_100            INTEGER,
  confidence           NUMERIC,
  condition_relevance  NUMERIC,
  distance_miles       INTEGER,
  rank                 INTEGER,
  created_at           TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_match_results_run ON public.match_results(run_id);

-- ============================================================
-- match_result_criteria — per-criterion evidence for a result
-- ============================================================

CREATE TABLE IF NOT EXISTS public.match_result_criteria (
  id                   BIGSERIAL PRIMARY KEY,
  result_id            BIGINT NOT NULL REFERENCES public.match_results(id) ON DELETE CASCADE,
  criterion_id         TEXT NOT NULL,
  bucket               TEXT,                       -- why_fit | missing_info | may_exclude
  status               TEXT,
  confidence_band      TEXT,                       -- high | medium | low
  source_text          TEXT,
  patient_fact         TEXT
);
CREATE INDEX IF NOT EXISTS idx_match_result_criteria_result ON public.match_result_criteria(result_id);

-- ============================================================
-- validation_labels — hand-labeled gold set (spec §Phase 5)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.validation_labels (
  id                   BIGSERIAL PRIMARY KEY,
  profile_id           TEXT NOT NULL,              -- a patient profile id
  nct_id               TEXT NOT NULL,
  label                TEXT NOT NULL,              -- match | non_match | ambiguous | random
  gold_match           BOOLEAN NOT NULL DEFAULT FALSE,
  labeled_by           TEXT,
  notes                TEXT,
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (profile_id, nct_id)
);
CREATE INDEX IF NOT EXISTS idx_validation_labels_profile ON public.validation_labels(profile_id);

-- ============================================================
-- RLS — operational data, service-role only (no anon policy).
-- ============================================================

ALTER TABLE public.match_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_result_criteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.validation_labels ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.match_runs IS 'One matcher invocation per patient (non-PHI: patient = projected-facts hash).';
COMMENT ON TABLE public.validation_labels IS 'Hand-labeled gold set for false-exclusion / recall@K / precision@10 metrics.';
