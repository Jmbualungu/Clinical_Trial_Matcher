-- Phase 5 — Pilot analytics table
-- Tracks search events, result views, and CTA clicks for pilot measurement.
-- No PHI stored — only anonymized session events.

CREATE TABLE IF NOT EXISTS public.pilot_event (
  id              BIGSERIAL PRIMARY KEY,
  session_id      TEXT NOT NULL,          -- Anonymous session ID (generated client-side)
  event_type      TEXT NOT NULL,          -- search_started | results_viewed | result_expanded | cta_clicked
  condition       TEXT,                   -- Condition searched (no name/DOB/etc)
  result_count    INTEGER,
  nct_id          TEXT,                   -- For result-level events
  match_status    TEXT,                   -- For result-level events
  mode            TEXT DEFAULT 'patient', -- patient | clinician
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Public insert allowed (anonymous telemetry) — no SELECT for anon
GRANT INSERT ON public.pilot_event TO anon, authenticated;
GRANT USAGE ON SEQUENCE public.pilot_event_id_seq TO anon, authenticated;

-- Only service role can read analytics
