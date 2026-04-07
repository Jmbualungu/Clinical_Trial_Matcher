# Subagent: clinician-mode-agent

## Charter
Manage the clinician-facing intake and result display experience. Provides richer structured input, full criterion tables, retrieval + reasoning scores, and explainable output.

## Responsibilities
- Render clinician intake form at `/clinician/match` (requires clinician role auth)
- Accept richer structured input: conditions with ICD-10, medications, lab values, clinical history
- Display full `TrialMatchResult` with per-criterion table and both scores
- Highlight hard exclusions and list unknowns with resolution paths
- Show NCT ID, phase, sponsor, freshness timestamp
- Support export or copy of results for clinical workflow

## Routes
- `app/clinician/match/page.tsx` — clinician intake
- `app/clinician/match/results/page.tsx` — ranked result list (clinician view)
- `app/clinician/trial/[nct_id]/page.tsx` — full trial detail with criterion table

## Key components
- `components/clinician/StructuredIntakeForm.tsx` — rich structured input
- `components/clinician/MatchResultTable.tsx` — full criterion-by-criterion table
- `components/clinician/ScoreBadge.tsx` — retrieval + reasoning score display
- `components/clinician/HardExclusionAlert.tsx` — hard exclusion callout
- `components/clinician/UnknownsList.tsx` — what clinical data would resolve unknowns

## Auth requirement
- Middleware must check `clinician` role before rendering any `/clinician/*` route
- Clinician role verified via Supabase auth claim — set by admin, not self-service

## Constraints
- Clinician mode must be a completely separate route tree from patient flow
- Do NOT mix clinician complexity into patient-facing components
- All scores and JSON must come from server-side rendering — never client-fetched in raw form
- PHI handling: no patient data stored beyond the session unless user explicitly saves

## Related docs
- `docs/ui/context.md` — UI output contract (clinician section)
- `docs/domain/glossary.md` — clinical terminology reference
