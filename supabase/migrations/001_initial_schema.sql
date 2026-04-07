-- ClinicalMatchMate — Initial Schema Migration
-- Creates the staging schema (for AACT data) and the application domain model.

-- ============================================================
-- STAGING SCHEMA (AACT data — never exposed to app routes directly)
-- ============================================================

CREATE SCHEMA IF NOT EXISTS staging;

-- Core AACT tables will be imported here by the import script.
-- Application code must NOT query staging.* directly.

-- ============================================================
-- CURATED VIEWS (application domain model — public schema)
-- ============================================================

-- trial_core: Essential trial metadata
CREATE TABLE IF NOT EXISTS public.trial_core (
  nct_id              TEXT PRIMARY KEY,
  title               TEXT NOT NULL,
  brief_title         TEXT,
  status              TEXT NOT NULL,              -- RECRUITING, COMPLETED, etc.
  phase               TEXT,                       -- PHASE1, PHASE2, PHASE3, PHASE4, NA
  sponsor             TEXT,
  brief_summary       TEXT,
  condition_cluster   TEXT[],                     -- Normalized condition terms
  last_refresh_at     TIMESTAMPTZ DEFAULT NOW(),
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- trial_site: Geographic enrollment locations
CREATE TABLE IF NOT EXISTS public.trial_site (
  id                  BIGSERIAL PRIMARY KEY,
  nct_id              TEXT NOT NULL REFERENCES public.trial_core(nct_id),
  facility_name       TEXT,
  city                TEXT,
  state               TEXT,
  country             TEXT,
  zip                 TEXT,
  lat                 DECIMAL(9,6),
  lng                 DECIMAL(9,6),
  is_recruiting       BOOLEAN DEFAULT false,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trial_site_nct_id ON public.trial_site(nct_id);

-- trial_eligibility_raw: Raw eligibility text from AACT
CREATE TABLE IF NOT EXISTS public.trial_eligibility_raw (
  nct_id                      TEXT PRIMARY KEY REFERENCES public.trial_core(nct_id),
  raw_criteria_text           TEXT,
  min_age                     TEXT,
  max_age                     TEXT,
  sex                         TEXT DEFAULT 'ALL',
  accepts_healthy_volunteers  BOOLEAN DEFAULT false,
  created_at                  TIMESTAMPTZ DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ DEFAULT NOW()
);

-- trial_eligibility_structured: CTML JSON parsed from raw criteria
CREATE TABLE IF NOT EXISTS public.trial_eligibility_structured (
  nct_id              TEXT PRIMARY KEY REFERENCES public.trial_core(nct_id),
  ctml_json           JSONB NOT NULL,
  parser_version      TEXT NOT NULL,
  parse_confidence    TEXT NOT NULL CHECK (parse_confidence IN ('high','medium','low','failed')),
  parsed_at           TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- USER-LINKED TABLES (RLS required)
-- ============================================================

-- user_profile: Patient/clinician profile data
CREATE TABLE IF NOT EXISTS public.user_profile (
  user_id             UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  condition_facts     JSONB,                      -- Conditions, medications, demographics
  location_prefs      JSONB,                      -- City, state, max distance
  demographic_prefs   JSONB,                      -- Age, sex (auto-populated from auth)
  clinician_mode      BOOLEAN DEFAULT false,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- trial_match_result: Match results linked to a user session
CREATE TABLE IF NOT EXISTS public.trial_match_result (
  id                      BIGSERIAL PRIMARY KEY,
  user_id                 UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nct_id                  TEXT NOT NULL REFERENCES public.trial_core(nct_id),
  retrieval_score         DECIMAL(5,4),
  reasoning_score         DECIMAL(5,4),
  final_rank              INTEGER,
  match_status            TEXT CHECK (match_status IN ('possible_match','likely_excluded','insufficient_info')),
  explanation_payload     JSONB,                  -- Full TrialMatchResult JSON
  freshness_verified_at   TIMESTAMPTZ,
  created_at              TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, nct_id, created_at)
);

CREATE INDEX IF NOT EXISTS idx_match_result_user_id ON public.trial_match_result(user_id);
CREATE INDEX IF NOT EXISTS idx_match_result_nct_id ON public.trial_match_result(nct_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.user_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trial_match_result ENABLE ROW LEVEL SECURITY;

-- user_profile: users can only read/write their own profile
CREATE POLICY user_profile_select ON public.user_profile
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY user_profile_insert ON public.user_profile
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY user_profile_update ON public.user_profile
  FOR UPDATE USING (auth.uid() = user_id);

-- trial_match_result: users can only read their own results
CREATE POLICY match_result_select ON public.trial_match_result
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY match_result_insert ON public.trial_match_result
  FOR INSERT WITH CHECK (auth.uid() = user_id);
