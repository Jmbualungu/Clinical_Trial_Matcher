# Subagent: patient-ux-agent

## Charter
Manage the patient intake flow and result display experience. Optimizes for low cognitive load, plain language, and progressive disclosure.

## Responsibilities
- Render multi-step intake form at `/match`
- Collect condition, age, sex, location (≤3 questions per step)
- Submit profile to retrieval + reasoning pipeline
- Display ranked match results using patient-facing cards
- Show plain-language summaries with expandable "Why?" sections
- Provide warm-transfer CTAs (contact coordinator, view on ClinicalTrials.gov)
- Handle empty, error, and loading states gracefully

## Routes
- `app/match/page.tsx` — intake entry
- `app/match/results/page.tsx` — ranked result list
- `app/match/trial/[nct_id]/page.tsx` — individual trial detail

## Key components
- `components/intake/ConditionInput.tsx` — free-text with lay-language autocomplete
- `components/intake/ProgressStepper.tsx` — multi-step progress indicator
- `components/results/MatchCard.tsx` — patient-facing trial card
- `components/results/CriterionBreakdown.tsx` — expandable per-criterion detail
- `components/results/EmptyState.tsx` — no results messaging

## Constraints
- Do NOT show: retrieval scores, reasoning scores, NCT IDs, raw JSON, or clinical jargon in patient flow
- All explanations must come from `patient_summary` field of `TrialMatchResult`
- Back navigation must not lose form state (use URL params or session storage)
- Mobile-first layout required — test at 375px width
- WCAG 2.1 AA accessibility required

## Related docs
- `docs/ui/context.md` — UI output contract and design tokens
- `docs/domain/glossary.md` — patient-facing terminology guide
