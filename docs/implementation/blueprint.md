# ClinicalMatchMate — Implementation Blueprint

> Authoritative build plan. Derived from the Claude Project Implementation Blueprint (April 2026).

## 1. Product goal and MVP scope

Help patients and clinicians discover relevant actively recruiting clinical trials faster and with more confidence by transforming fragmented trial data and difficult eligibility criteria into a clearer matching experience.

MVP scope: structured retrieval + explainable reasoning on top of an AACT-backed PostgreSQL foundation, with patient and clinician intake flows.

## 2. Locked architecture decisions

| Decision | Ruling |
|---|---|
| Primary data source | AACT PostgreSQL dump in `staging` schema |
| Bulk trial data | Never query raw ClinicalTrials.gov JSON for matching |
| External API use | ClinicalTrials.gov API v2 for verification and freshness only |
| Matching approach | Two-stage: SQL narrowing → LLM criterion reasoning |
| Eligibility representation | CTML-inspired nested JSON with cohort hierarchy |
| Explanation requirement | Criterion-level for every match/mismatch |
| DB schema exposure | Curated views only — never raw AACT tables |
| RLS | Required on all user-linked tables from day 1 |
| Frontend | Next.js App Router + TypeScript + Tailwind + shadcn/ui |

## 3. Directory structure

```
app/                    Next.js routes and layouts
components/             Shared UI building blocks
lib/
  matching/             Scoring helpers and ranking logic
  parsers/              Eligibility text → CTML JSON
  ontology/             ICD-10, MeSH, lay-language bridge
  schema/               TypeScript types and CTML JSON schema
supabase/
  migrations/           Versioned SQL migrations
  seed/                 Test data and AACT fixture subsets
  functions/            Edge Functions (server-only operations)
  policies/             RLS policy definitions
docs/
  implementation/       Blueprint, ADRs, decisions log
  prompts/              Reusable MCP and LLM prompt library
  ui/                   UI output contract, design tokens
  domain/               Glossary and ontology notes
scripts/
  import/               AACT import jobs
  normalize/            Normalization and ETL jobs
  refresh/              Trial freshness refresh tasks
  eval/                 Match quality and explanation evaluation
agents/                 Subagent definitions and charters
```

## 4. Subagents and skills

### Subagents (narrow charters, defined in `agents/`)

| Agent | Charter | Input | Output |
|---|---|---|---|
| `trial-data-agent` | Import AACT, verify freshness | AACT dump path / nct_id list | Populated staging tables, freshness flags |
| `eligibility-parser-agent` | Parse raw eligibility text | Raw criteria text, nct_id | CTML JSON, parse confidence score |
| `retrieval-agent` | SQL narrowing and scoring | Condition, age, sex, location | Ranked candidate list with retrieval scores |
| `reasoning-agent` | LLM criterion-by-criterion matching | Candidate list + user profile | Match results with explanation payloads |
| `patient-ux-agent` | Patient intake and result display | Patient-facing session | Intake form data, result page rendering |
| `clinician-mode-agent` | Clinician structured I/O | Clinician-facing session | Structured input form, explainable output |

## 5. Data models

```sql
-- trial_core
nct_id, title, status, phase, sponsor, brief_summary,
condition_cluster, last_refresh_at

-- trial_site
nct_id, city, state, country, lat, lng, is_recruiting

-- trial_eligibility_raw
nct_id, raw_criteria_text, min_age, max_age, sex,
accepts_healthy_volunteers

-- trial_eligibility_structured
nct_id, ctml_json, parser_version, parse_confidence, parsed_at

-- user_profile (RLS required)
user_id, condition_facts, location_prefs, demographic_prefs,
clinician_mode, created_at

-- trial_match_result (RLS required)
user_id, nct_id, retrieval_score, reasoning_score, final_rank,
explanation_payload, freshness_verified_at
```

## 6. Matching logic rules

1. Never let the LLM evaluate the entire trial corpus — SQL narrowing first
2. Keep retrieval score and reasoning score separate for diagnosability
3. Store explanations as structured JSON, not prose
4. Return confidence and uncertainty when eligibility depends on missing facts
5. Distinguish: **hard exclusion** | **soft preference mismatch** | **unknown**

## 7. Build phases

### Phase 0 — Foundation ✓
- [x] Repo initialized (Next.js App Router, TypeScript, Tailwind, shadcn/ui)
- [x] Supabase SDK + CLI installed
- [x] Anthropic SDK installed
- [x] CLAUDE.md, blueprint, decisions log, prompt library scaffolded
- [x] Directory structure created
- [x] Subagent charters defined (6 agents in `agents/`)
- [x] Supabase project linked (cbayvmlfqzavuyumnobm)
- [x] `.env.local` template committed (values excluded)
- [x] Minimal patient-facing landing page
- [ ] Base auth wired up (deferred — dev bypass active)

### Phase 1 — Trial data backbone ✓
- [x] AACT import script (`npm run import:aact`)
- [x] Initial schema migration with RLS
- [x] Curated tables: trial_core (64,904), trial_site (412,100), trial_eligibility_raw (64,904)
- [x] Freshness refresh script (`npm run refresh:freshness`)
- [x] RLS policies on user_profile and trial_match_result

### Phase 2 — Retrieval and normalization ✓
- [x] Title + summary ILIKE retrieval with fallback
- [x] Ontology bridge — lay language → Claude expansion
- [x] Retrieval quality tests (4/4 passing)
- [x] Service role client for trial data reads

### Phase 3 — Criteria parsing and reasoning ✓
- [x] CTML JSON schema (`lib/schema/ctml.ts`)
- [x] Eligibility parser with retry + fallback
- [x] LLM criterion-by-criterion reasoning
- [x] `/api/match/retrieve` and `/api/match/reason` endpoints
- [x] Batch eligibility parser script

### Phase 4 — Patient and clinician UX ✓
- [x] Patient 3-step intake form (`/match`)
- [x] Patient results page with lazy reasoning load
- [x] Clinician structured intake (`/clinician/match`)
- [x] Clinician results with criterion table + scores
- [x] MatchCard with expandable criterion breakdown

### Phase 5 — Evaluation and pilot readiness ✓
- [x] Full pipeline eval (2/2 passing — `npm run eval:pipeline`)
- [x] Pilot analytics table + event tracking
- [x] `/api/analytics/event` endpoint
- [x] Turbopack root configured
- [x] Google Fonts removed (build-environment safe)
- [ ] Supabase Auth wired up (production requirement)
- [ ] Batch eligibility parsing run on full corpus
- [ ] Grant/demo documentation

## 8. Risks to manage early

- Overusing LLM before SQL narrows the search space
- Losing hierarchy when parsing eligibility text
- Third-party MCP tools near PHI
- Public schema exposure growing faster than access-control review
- Mixing patient/clinician complexity in a single UX path
- Measuring success only by match count (not comprehension or enrollment progression)
