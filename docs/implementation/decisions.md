# Architecture Decision Records

> Running log of decisions made during ClinicalMatchMate development.
> Format: ADR-NNN | Date | Status | Decision

---

## ADR-001 | 2026-04-02 | Accepted | Use AACT PostgreSQL dump as primary trial data source

**Context:** ClinicalTrials.gov provides both a JSON API and downloadable PostgreSQL dumps via AACT (Aggregate Analysis of ClinicalTrials.gov). Repeatedly querying the JSON API for bulk matching would be slow, rate-limited, and fragile.

**Decision:** Import the AACT PostgreSQL dump into a `staging` schema. Use ClinicalTrials.gov API v2 only for freshness verification and targeted drill-down on a small number of candidates.

**Consequences:** Requires an import pipeline and a refresh strategy, but enables fast SQL-based retrieval at scale.

---

## ADR-002 | 2026-04-02 | Accepted | Two-stage matching architecture

**Context:** LLM evaluation of thousands of eligibility criteria against a user profile is expensive, slow, and produces unauditable results.

**Decision:** Stage 1 — SQL deterministic narrowing to produce a candidate shortlist (typically <50 trials). Stage 2 — LLM criterion-by-criterion reasoning only on the shortlist.

**Consequences:** Retrieval quality gates reasoning quality. Retrieval must be tested independently.

---

## ADR-003 | 2026-04-02 | Accepted | CTML-inspired JSON for structured eligibility representation

**Context:** Raw eligibility text is free-form prose with nested bullets, cohort-specific rules, and implied boolean logic. It cannot be reliably reasoned over directly.

**Decision:** Parse raw eligibility text into a CTML-inspired JSON structure with explicit boolean operators, cohort hierarchy, and criterion types (inclusion/exclusion, hard/soft).

**Consequences:** Requires a parser pipeline with validation and fallback states.

---

## ADR-004 | 2026-04-02 | Accepted | Row Level Security on all user-linked tables

**Context:** user_profile and trial_match_result contain user data that must be isolated per user.

**Decision:** Enable RLS on these tables from the initial migration. All queries go through authenticated Supabase client. Service-role operations only in Edge Functions.

**Consequences:** Auth must be wired up before any user-data endpoints can be tested end-to-end.
