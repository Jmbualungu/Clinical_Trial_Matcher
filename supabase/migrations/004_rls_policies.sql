-- Align RLS with intent: trial_* tables are publicly readable; pilot_event
-- accepts anonymous INSERTs but only the service role can SELECT.
--
-- Background: Supabase enables RLS by default on all new tables. Migrations
-- 001 and 002 granted SELECT on trial_* tables to anon, but without an
-- SELECT policy those grants are silently blocked by PostgREST. The current
-- API routes use the service-role client (which bypasses RLS) so the app
-- works, but this migration makes the intent explicit and unblocks any
-- future client-side reads via the anon key.

-- ── trial_* tables: public read ──
ALTER TABLE public.trial_core ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS trial_core_select ON public.trial_core;
CREATE POLICY trial_core_select ON public.trial_core
  FOR SELECT USING (true);

ALTER TABLE public.trial_site ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS trial_site_select ON public.trial_site;
CREATE POLICY trial_site_select ON public.trial_site
  FOR SELECT USING (true);

ALTER TABLE public.trial_eligibility_raw ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS trial_eligibility_raw_select ON public.trial_eligibility_raw;
CREATE POLICY trial_eligibility_raw_select ON public.trial_eligibility_raw
  FOR SELECT USING (true);

ALTER TABLE public.trial_eligibility_structured ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS trial_eligibility_structured_select ON public.trial_eligibility_structured;
CREATE POLICY trial_eligibility_structured_select ON public.trial_eligibility_structured
  FOR SELECT USING (true);

-- ── pilot_event: anonymous INSERT, service-role-only SELECT ──
-- (RLS is auto-enabled by Supabase; we add the policy that the GRANT in
-- migration 003 was relying on.)
ALTER TABLE public.pilot_event ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS pilot_event_insert ON public.pilot_event;
CREATE POLICY pilot_event_insert ON public.pilot_event
  FOR INSERT WITH CHECK (true);

-- No SELECT policy on pilot_event — only service role can read analytics.
