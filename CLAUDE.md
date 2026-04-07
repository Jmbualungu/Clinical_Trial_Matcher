@AGENTS.md

# ClinicalMatchMate — Project Mission & Operating Rules

## What this project does
ClinicalMatchMate helps patients and clinicians discover relevant actively recruiting clinical trials by transforming fragmented AACT trial data and difficult eligibility criteria into a clear, explainable matching experience.

## Stack
- **Frontend:** Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** Supabase (PostgreSQL + Auth + RLS + Edge Functions)
- **AI:** Anthropic Claude API (`@anthropic-ai/sdk`) — used for eligibility reasoning and explanation generation
- **Data:** AACT PostgreSQL dump (primary), ClinicalTrials.gov API v2 (verification only)

## Locked architecture decisions
1. AACT dump is the primary trial data source — never bulk-query raw ClinicalTrials.gov JSON for matching
2. Two-stage matching: SQL deterministic narrowing → LLM criterion-by-criterion reasoning on a small candidate set
3. Eligibility criteria are parsed into CTML-inspired JSON with nested boolean logic and cohort hierarchy
4. Every match/mismatch requires a criterion-level explanation — no black-box outputs
5. AACT tables live in a `staging` schema — application routes only touch curated views
6. Row Level Security on all user-linked tables from day 1
7. Service-role operations only in server-only code or Edge Functions — never in client components

## Security rules
- Never expose `service_role` key to the client
- PHI must not flow through third-party MCP servers or external logging
- All environment secrets in `.env.local` (never committed)
- Public schema contains only non-PHI, non-user-linked objects

## Quality bar
- Matching logic must separate retrieval score from reasoning score
- Parser output must be valid against the CTML JSON schema in `lib/schema/ctml.ts`
- Hard exclusions, soft mismatches, and unknowns must be distinctly represented
- Every API route must handle auth failure, empty results, and malformed input

## Subagent charters (see `agents/` directory)
- `trial-data-agent` — AACT import, freshness verification via ClinicalTrials.gov API v2
- `eligibility-parser-agent` — raw eligibility text → CTML-inspired JSON
- `retrieval-agent` — SQL narrowing, deterministic filtering, retrieval scoring
- `reasoning-agent` — LLM criterion-by-criterion matching and explanation
- `patient-ux-agent` — patient intake flow, progressive disclosure
- `clinician-mode-agent` — clinician structured input/output

## Claude operating rules
1. Respect locked decisions above unless a `docs/implementation/decisions.md` ADR replaces one
2. Prefer minimal, reversible diffs over large rewrites
3. When adding a dependency, explain why existing tools were insufficient
4. When touching security boundaries, note PHI flow, secrets, and DB access scope explicitly
5. When writing prompts, specify inputs, outputs, schema, and failure handling
6. When parsing eligibility text, optimize for explainability and recoverability
7. When there is ambiguity, propose a default and move forward

## Build phases
- **Phase 0 (current):** Foundation — repo, stack, auth, docs skeleton ✓
- **Phase 1:** Trial data backbone — AACT import, curated views, refresh process
- **Phase 2:** Retrieval and normalization — search endpoints, ontology bridge
- **Phase 3:** Criteria parsing and reasoning — CTML JSON, LLM pipeline
- **Phase 4:** Patient and clinician UX
- **Phase 5:** Evaluation and pilot readiness
