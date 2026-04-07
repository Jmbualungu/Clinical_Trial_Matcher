-- Grant read access on public trial tables to anon and authenticated roles.
-- trial_core, trial_site, trial_eligibility_raw, trial_eligibility_structured
-- are not user-linked and should be publicly readable via the API.

GRANT SELECT ON public.trial_core TO anon, authenticated;
GRANT SELECT ON public.trial_site TO anon, authenticated;
GRANT SELECT ON public.trial_eligibility_raw TO anon, authenticated;
GRANT SELECT ON public.trial_eligibility_structured TO anon, authenticated;

-- user_profile and trial_match_result are protected by RLS — no anon grant needed.
