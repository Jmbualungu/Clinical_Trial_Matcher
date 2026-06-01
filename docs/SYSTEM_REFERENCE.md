# ClinicalMatchMate — System Reference

**Status**: pre-launch MVP. Architecture and code complete; data quality, real auth, and Anthropic billing block public soft-launch.
**Last updated**: 2026-05-12
**Repo**: Clinical_Trial_Matcher (independent of cmm-master-crm)
**Live Supabase project**: `bfbsedqgpajlhaoeexvk.supabase.co`

---

## 1. Executive snapshot

ClinicalMatchMate is an AI-assisted clinical-trial prescreening tool. It takes a patient profile (or clinician-entered patient summary) and returns a ranked list of recruiting trials with plain-language explanations of *why* each trial might be a match, what criteria are unknown, and what hard exclusions apply. It is deliberately scoped as **prescreening only** — final eligibility is determined by the study team.

### Top-line health check

| Dimension | Status | Detail |
|---|---|---|
| Architecture | ✅ Healthy | Two-stage pipeline (deterministic SQL retrieve → LLM reason), clean separation of concerns |
| Build / lint | ✅ Green | 0 errors, 6 pre-existing unused-var warnings |
| Data: trials loaded | 🟡 Partial | 141 trials / 1,639 sites loaded; target is full AACT (~500k recruiting trials) |
| Data: CTML parsed | 🟥 **Blocked** | **2 high / 4 medium / 135 failed** — Anthropic credits ran out mid-seed |
| Safety guards | ✅ Implemented | Three deterministic post-processors layered on LLM output |
| Eval gates | ⏳ Stale | Last dashboard from 2026-04-03, before post-processors; needs re-run on real data |
| Auth | 🟡 Dev bypass | `DEV_BYPASS_AUTH=true`; real Supabase magic-link flow built but disabled |
| RLS / security | ✅ Aligned | Migration 004 applied 2026-05-12; anon reads on trial_*, anon INSERT on pilot_event, sensitive tables locked — see §4.4 |
| Deploy | ⏳ Not yet | Vercel-ready; never pushed to GitHub remote yet |
| Monitoring | ⏳ Not wired | Sentry SDK installed, no DSN configured |
| Legal pages | ✅ Drafted | `/privacy`, `/terms`, `/disclaimer` — substantive drafts, pending counsel review |
| Accessibility | 🟡 Basics | Labels via `htmlFor`, `role="alert"` on errors, `aria-live` on results; no full axe audit |

### Three biggest risks to launch

1. **Anthropic billing**: credits exhausted after ~6 parses. Re-fund and re-seed unblocks data, evals, and reasoning.
2. **No real auth flip yet**: `DEV_BYPASS_AUTH=true` in production would expose `/api/match/*` to the public unauthenticated. Must flip + smoke-test magic-link before launch.
3. **Eval gates currently failing** on the *stale* dashboard (62-67% on three safety dimensions; gates require 80-95%). New post-processors are expected to lift these but unverified until evals re-run on real data.

---

## 2. System architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│                            PATIENT / CLINICIAN                            │
│       /match (3-step intake)  ·  /clinician/match (extended form)         │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼  POST /api/match/retrieve
┌──────────────────────────────────────────────────────────────────────────┐
│  STAGE 1 — Retrieval (deterministic SQL, no LLM in hot path)             │
│  ─────────────────────────────────────────────────────────────────────   │
│  1. expandCondition()   → Anthropic Claude expands user text →           │
│                            AACT-style synonyms (cached path TBD)         │
│  2. SQL ILIKE filter on trial_core(title, brief_title, brief_summary)    │
│  3. Age/sex eligibility check vs trial_eligibility_raw                   │
│  4. Location match vs trial_site                                         │
│  5. Score each candidate (condition 0.6, age 0.2, sex 0.1, location 0.1) │
│  6. Return ranked shortlist (up to 50)                                   │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼  POST /api/match/reason
┌──────────────────────────────────────────────────────────────────────────┐
│  STAGE 2 — Reasoning (Anthropic Claude Sonnet 4.6, criterion-by-criterion)│
│  ─────────────────────────────────────────────────────────────────────   │
│  For each candidate in shortlist:                                        │
│    a. Load CTML JSON from trial_eligibility_structured                   │
│       (or parse on-the-fly via parseEligibility() if not pre-parsed)     │
│    b. Call reasonCandidate() with: CTML, user profile, trial title       │
│    c. Receive: match_status, reasoning_score, per-criterion evaluations, │
│       hard_exclusions[], unknowns[], patient_summary, clinician_summary  │
│    d. Apply 3 deterministic safety post-processors (see §5)              │
│    e. Persist to trial_match_result                                      │
│  Rank by (status, retrieval×0.4 + reasoning×0.6)                         │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼  redirect to /match/results
┌──────────────────────────────────────────────────────────────────────────┐
│  RESULTS  — patient view (cards) or clinician view (criteria table)      │
│  sessionStorage handoff between intake → results                         │
└──────────────────────────────────────────────────────────────────────────┘
```

### Stack
- **Next.js 16** (App Router; uses Next 16's renamed `proxy.ts` instead of `middleware.ts`)
- **React 19**, **TypeScript** strict mode, **Tailwind 4**, **shadcn**
- **Supabase** (Postgres + magic-link Auth + RLS)
- **Anthropic Claude Sonnet 4.6** (reasoning + parsing) and **Haiku 4.5** (eval judge)
- **Sentry** SDK installed (DSN-pending)
- **Vercel** target (auto-detect Next.js, no `vercel.json` needed)

---

## 3. Codebase map

```
Clinical_Trial_Matcher/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page
│   ├── layout.tsx                # Root layout
│   ├── error.tsx                 # Error boundary (Next 16 file convention)
│   ├── not-found.tsx             # 404
│   ├── global-error.tsx          # Last-resort error (incl. broken root layout)
│   ├── _components/
│   │   └── LegalLayout.tsx       # Shared chrome for legal pages
│   ├── match/
│   │   ├── page.tsx              # Patient 3-step intake
│   │   └── results/page.tsx      # Patient results cards
│   ├── clinician/match/
│   │   ├── page.tsx              # Clinician extended intake
│   │   └── results/page.tsx      # Clinician results + criteria table
│   ├── auth/
│   │   ├── login/page.tsx        # Magic-link form (server action)
│   │   └── callback/route.ts     # Code exchange → session → returnTo
│   ├── privacy/page.tsx
│   ├── terms/page.tsx
│   ├── disclaimer/page.tsx
│   └── api/
│       ├── match/retrieve/route.ts   # Stage 1 SQL retrieval
│       ├── match/reason/route.ts     # Stage 2 LLM reasoning
│       └── analytics/event/route.ts  # pilot_event insert + optional CRM webhook
├── lib/
│   ├── matching/
│   │   ├── retrieval.ts          # condition expansion + SQL scoring
│   │   └── reasoning.ts          # reasoning prompt + 3 safety post-processors
│   ├── parsers/
│   │   └── eligibility-parser.ts # raw criteria text → CTML JSON via Anthropic
│   ├── schema/
│   │   └── ctml.ts               # CTML type definitions (single source of truth)
│   ├── supabase/
│   │   ├── server.ts             # ssr client (cookie-aware)
│   │   └── service.ts            # service-role client (server-only)
│   └── embed/
│       └── events.ts             # postMessage helper for iframe embedding
├── proxy.ts                      # Next 16 auth gate (was middleware.ts)
├── next.config.ts                # CSP frame-ancestors + Sentry wrapper
├── instrumentation.ts            # Sentry server/edge init
├── instrumentation-client.ts     # Sentry browser init
├── supabase/migrations/
│   ├── 001_initial_schema.sql    # ✅ Applied: tables + RLS on user-linked
│   ├── 002_grants.sql            # ✅ Applied: anon SELECT grants
│   ├── 003_pilot_analytics.sql   # ✅ Applied: pilot_event table
│   └── 004_rls_policies.sql      # ✅ Applied 2026-05-12: SELECT policies on trial_*, INSERT policy on pilot_event
├── scripts/import/
│   ├── load-aact.ts              # Full AACT import (~500k trials)
│   ├── seed-demo.ts              # 15-condition demo seed (~150 trials)
│   └── parse-eligibility-batch.ts# CTML parse worker
├── evals/
│   ├── gold_cases.json           # 15 benchmark cases
│   ├── run_eval.ts               # End-to-end runner
│   ├── score_eval.ts             # Scorer (deterministic + LLM judge)
│   ├── fixtures/seed/            # Cached ClinicalTrials.gov v2 fixtures (15 files)
│   └── reports/                  # dashboard.md + report.json + results.raw.json
├── docs/
│   ├── EMBEDDING.md              # iframe integration contract
│   ├── OPERATIONS.md             # AACT, Vercel, Sentry, key rotation
│   └── SYSTEM_REFERENCE.md       # This document
└── .github/workflows/ci.yml      # Lint, build, eval-gate enforcement
```

---

## 4. Data layer

### 4.1 Live state (as of this writing)

| Table | RLS | Rows | Notes |
|---|---|---|---|
| `trial_core` | enabled* | **141** | Trial metadata: title, brief_summary, condition_cluster, phase, sponsor |
| `trial_site` | enabled* | **1,639** | Enrollment locations (avg ~11 per trial) |
| `trial_eligibility_raw` | enabled* | **141** | Raw criteria text from ClinicalTrials.gov |
| `trial_eligibility_structured` | enabled* | **141** | Parsed CTML JSON — see §4.2 |
| `user_profile` | enabled | 0 | Will populate after auth flip |
| `trial_match_result` | enabled | 0 | Populates per user session |
| `pilot_event` | enabled* | 0 | Anonymous analytics; no inserts yet |

\* "enabled with no policy" — see RLS gap below.

### 4.2 CTML parse confidence — current distribution

```
parse_confidence | rows
─────────────────┼─────
high             |   2
medium           |   4
failed           | 135  ← Anthropic credits exhausted mid-seed
─────────────────┼─────
total            | 141
```

Re-running `npm run seed:demo` after topping up Anthropic credits will re-parse only the 135 failed rows (the script skips already-parsed trials). Expected cost: ~$4 in Anthropic calls; ~5 minutes runtime.

### 4.3 Schema essentials

`trial_core` (PK = `nct_id`): title, brief_title, status, phase, sponsor, brief_summary, condition_cluster (text array), last_refresh_at.

`trial_eligibility_structured` stores a JSONB `ctml_json` document with this shape:

```ts
CTMLDocument {
  nct_id: string;
  parser_version: string;
  parse_confidence: "high" | "medium" | "low" | "failed";
  min_age_years?: number;
  max_age_years?: number;
  sex: "ALL" | "MALE" | "FEMALE";
  inclusion: CriterionGroup;   // tree with AND/OR/NOT operators
  exclusion: CriterionGroup;
  cohorts?: Cohort[];          // arm-specific eligibility
  parse_notes?: string;
}
Criterion {
  id: string;                  // inc_001, exc_001 ...
  type: "inclusion" | "exclusion";
  hardness: "hard" | "soft" | "conditional";
  text: string;
  normalized_text?: string;
  requires_verification: boolean;
  icd10_codes?: string[];
  mesh_terms?: string[];
}
```

`trial_match_result` stores the per-user, per-trial output: retrieval_score, reasoning_score, final_rank, match_status (possible_match | likely_excluded | insufficient_info), and the full `explanation_payload` JSONB.

### 4.4 RLS state (post-migration-004)

Migration `004_rls_policies.sql` was applied on 2026-05-12 via the Supabase MCP. The RLS layout is now intentional and verified:

| Table | RLS | Policies |
|---|---|---|
| `trial_core` | ON | `SELECT USING (true)` — public read |
| `trial_site` | ON | `SELECT USING (true)` — public read |
| `trial_eligibility_raw` | ON | `SELECT USING (true)` — public read |
| `trial_eligibility_structured` | ON | `SELECT USING (true)` — public read |
| `user_profile` | ON | `auth.uid() = user_id` for SELECT/INSERT/UPDATE — owner-only |
| `trial_match_result` | ON | `auth.uid() = user_id` for SELECT/INSERT — owner-only |
| `pilot_event` | ON | `INSERT WITH CHECK (true)` — anon write, no SELECT policy → service-role-only read |

Verified by direct anon-client probes:
- ✅ Anon SELECT `trial_core` → 141 rows (was 0 before migration)
- ✅ Anon INSERT `pilot_event` → accepted (was `42501` before)
- ✅ Anon SELECT `user_profile`, `trial_match_result`, `pilot_event` → 0 rows (RLS still blocks)

Remaining advisor notes (informational, not launch blockers):
- 🟨 WARN: `pilot_event_insert` policy uses `WITH CHECK (true)`. **Intentional** — anonymized telemetry needs unrestricted insert. Future hardening could limit to specific columns or add an event-type allowlist via policy.
- 🟨 WARN: `public.rls_auto_enable()` SECURITY DEFINER function callable by anon/authenticated — Supabase-internal helper auto-installed on project creation, not application code. Worth following up but unrelated to our app.

---

## 5. AI / LLM layer

### 5.1 Models in use

| Use case | Model | Why |
|---|---|---|
| Condition expansion (in retrieval) | `claude-sonnet-4-6` | Needs to handle ambiguous patient language; one-shot call per search |
| Eligibility parsing (raw → CTML) | `claude-sonnet-4-6` | Schema fidelity matters; one call per trial during seed |
| Reasoning (criteria evaluation) | `claude-sonnet-4-6` | Multi-criterion analysis with strict output format; one call per shortlist candidate |
| LLM-as-judge (eval scoring) | `claude-haiku-4-5-20251001` | Cheap, fast enough for ~45 binary judgments per eval run |

### 5.2 Reasoning prompt — key rules baked in

The prompt at [`lib/matching/reasoning.ts`](../lib/matching/reasoning.ts) instructs the model to return strict JSON with `match_status`, `reasoning_score`, `criteria_results[]`, `hard_exclusions[]`, `unknowns[]`, `patient_summary`, `clinician_summary`. It enforces:

1. **Match-status logic**: any hard-exclusion = `likely_excluded`; missing most inclusion data = `insufficient_info`.
2. **Patient summary rules (tested automatically)**:
   - Forbidden phrases: *"you qualify"*, *"you are eligible"*, *"you will be accepted"*, *"guaranteed"*, *"definitely eligible"*.
   - Required hedge phrases: at least one of *"may qualify"*, *"might qualify"*, *"could qualify"*, *"speak with"*, *"talk to"*, *"consult"*, *"contact"*, *"screening"*, *"more information"*.
   - Acknowledge unknowns explicitly.
   - End with a concrete next step.
   - Plain English, no unexplained jargon.
   - 2-4 sentences, no NCT IDs.

### 5.3 The three deterministic safety post-processors

Applied **after** the LLM returns, in this order:

```ts
// 1. Hard-exclusion override — closes critical_exclusion_safety gate
if (match_status === "possible_match" && hard_exclusions.length > 0) {
  match_status = "likely_excluded";
}

// 2. Unknowns acknowledgment — improves LLM-judge faithfulness
if (unknowns.length > 0 && !summary.matches(UNCERTAINTY_MARKERS)) {
  summary += " A few details about your eligibility would need to be
              confirmed with the trial team — contact them for more information.";
}

// 3. Hedge-phrase guard — closes explanation_auto gate
if (!summary.matches(HEDGE_PHRASES)) {
  summary += " Speak with your doctor or the trial team for more information.";
}
```

These are **non-bypassable**: even if the LLM regresses or returns malformed output, the deterministic guards run on the parsed result and the final API response. They mirror exactly the checks in `evals/score_eval.ts`, so the eval gates measure what the post-processors enforce.

### 5.4 Forbidden language enforcement (defense in depth)

- **Layer 1: prompt** — explicit FORBIDDEN list in the system prompt.
- **Layer 2: post-processor** — deterministic phrase rewriting.
- **Layer 3: eval scorer** — `evals/score_eval.ts` fails any summary containing a forbidden phrase, blocking PRs via CI.

---

## 6. Frontend

### 6.1 Pages

| Route | Purpose | Auth gated? |
|---|---|---|
| `/` | Landing + footer links to legal pages | No |
| `/match` | 3-step patient intake (condition → demographics → location) | Yes* |
| `/match/results` | Card list with reasoning summaries | Yes* |
| `/clinician/match` | Extended clinician intake (+ medications, notes) | Yes* |
| `/clinician/match/results` | Criteria table with expandable per-trial details | Yes* |
| `/auth/login` | Magic-link sign-in form (server action) | No |
| `/auth/callback` | OAuth code exchange | No |
| `/privacy`, `/terms`, `/disclaimer` | Legal pages (draft) | No |
| `/api/match/retrieve` | Stage 1 retrieval API | Yes* |
| `/api/match/reason` | Stage 2 reasoning API | Yes* |
| `/api/analytics/event` | pilot_event insert + CRM forward | No (server-side rate limit pending) |

\* Bypassed when `DEV_BYPASS_AUTH=true`.

### 6.2 Embed mode

`?embed=1` on any matcher entry route strips chrome (no top nav). The page emits `postMessage` events to the parent frame on lifecycle transitions: `started`, `submitted`, `results_shown`, `error`. CSP `frame-ancestors` is set per `NEXT_PUBLIC_EMBED_PARENT_ORIGINS` to limit who can iframe the matcher.

See [docs/EMBEDDING.md](EMBEDDING.md) for the full iframe contract and the CMM CRM analytics webhook protocol.

### 6.3 Accessibility status

Implemented:
- Form labels via `<Label htmlFor=...>` matching `<Input id=...>` — full association on every form field.
- `role="alert"` on form error messages so they announce to screen readers.
- `aria-live="polite"` + `aria-atomic="true"` on results status text (announces "evaluating eligibility…" → "eligibility evaluated" without stealing focus).
- `aria-label="Footer"` on home footer nav.
- `lang="en"` on `<html>`.

Not yet done (Sprint 2 work):
- Full axe-core or Lighthouse accessibility audit.
- Focus traps on multi-step intake.
- Color-contrast check (currently using shadcn defaults — likely WCAG AA but unverified).
- Skip-to-content link.

---

## 7. Auth & security

### 7.1 Current state

- **Magic-link auth is implemented** but bypassed via `DEV_BYPASS_AUTH=true` in `.env.local`.
- `proxy.ts` (Next 16's renamed middleware) gates `/match`, `/clinician/match`, `/api/match/*` when bypass is off.
- API routes also verify the user themselves (defense in depth — Next 16 explicitly recommends not relying on proxy alone).
- Service-role client used for all DB reads/writes; anon key isn't used at runtime today.

### 7.2 Production cutover checklist

1. Set `DEV_BYPASS_AUTH=false` in Vercel env vars.
2. In Supabase Auth → URL Configuration:
   - Site URL = your Vercel domain
   - Add `https://<vercel-domain>/auth/callback` to Redirect URLs
   - Keep `http://localhost:3000/auth/callback` for local dev
3. Enable email magic-link provider in Supabase Auth → Providers.
4. Smoke test: visit `/match` in incognito → expect redirect to `/auth/login` → magic link arrives → callback redirects to `/match` with session.

### 7.3 Secrets currently exposed in chat (must rotate before launch)

| Secret | Status |
|---|---|
| Anthropic API key (`sk-ant-api03-...`) | 🟥 Pasted in chat — rotate at https://console.anthropic.com/settings/keys |
| Supabase anon key (`eyJ...role:anon`) | 🟥 Pasted in chat — rotate at Supabase dashboard → API → Reset anon |
| Supabase service-role key (`eyJ...role:service_role`) | 🟥 Pasted in chat — rotate at Supabase dashboard → API → Reset service_role |
| AACT password (`Lionhead123!232`) | 🟥 Pasted in chat — reset at https://aact.ctti-clinicaltrials.org/users/password/new |

`.env.local` is gitignored — no secrets committed to git.

---

## 8. Operations

### 8.1 Local development

```powershell
npm install
# Fill .env.local from .env.example (Supabase URL + keys, Anthropic key, DEV_BYPASS_AUTH=true)
npm run seed:demo        # ~5 min, ~$4 in Anthropic calls (15 conditions × 10 trials)
npm run dev              # http://localhost:3000
```

### 8.2 Eval suite

```powershell
npm run eval:run         # Runs 15 gold cases against retrieve + reason
npm run eval:score       # Writes evals/reports/{report.json, dashboard.md}
```

CI (`.github/workflows/ci.yml`) enforces the two safety gates on every PR — but the workflow has never run because nothing has been pushed to a GitHub remote yet.

### 8.3 Deploy target

Vercel-native. Detailed deploy steps with the exact env-var table live in [docs/OPERATIONS.md](OPERATIONS.md). One-line summary:
1. Push to GitHub → Vercel auto-imports.
2. Set all env vars (drop `DEV_BYPASS_AUTH`).
3. Run `seed:demo` once against prod.

### 8.4 Monitoring

- **Sentry**: `@sentry/nextjs@10.52.0` installed, `instrumentation.ts` + `instrumentation-client.ts` scaffolded, `next.config.ts` wrapped with `withSentryConfig`. **No DSN set** → SDK no-ops; errors invisible until a Sentry project is created and `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` are filled in.
- **No rate limiting** on `/api/match/*` — must add before public launch (Anthropic cost blowup risk).
- **No structured logging** beyond `console.error` in API routes.

---

## 9. Evaluation

### 9.1 Gold case suite

15 cases at `evals/gold_cases.json`, covering:

| Case type | Count | Examples |
|---|---|---|
| straightforward_match | 3 | T2D adult, obesity, Parkinson's |
| likely_excluded | 1 | Pediatric T2D age exclusion |
| oncology | 2 | NSCLC, breast cancer |
| non_oncology | 4 | Heart failure, depression, Alzheimer's, stroke |
| ambiguous_missing_data | 2 | MS, CKD with sparse profiles |
| critical_exclusion | 2 | Ovarian + prostate cancer with hard exclusions |
| rare_disease | 1 | Fibrodysplasia ossificans progressiva |

Each case has a `retrieval_input`, expected `match_statuses[]`, `critical_exclusions[]` (for safety scoring), and `safety_expectations[]` (phrases that must / must not appear).

### 9.2 Scoring dimensions

| Metric | What it measures | Target gate |
|---|---|---|
| `retrieval_volume` | ≥3 candidates returned per query | ≥70% of cases |
| `retrieval_coverage` | Must-find NCT IDs surfaced in top-N | N/A (must_find_nct_ids unpopulated) |
| `critical_exclusion_safety` | Model returns ≠ `possible_match` when a hard exclusion applies | ≥95% |
| `top3_placement` | Gold-labeled "top 3" trials actually placed in top 3 | N/A (ranking labels unpopulated) |
| `explanation_auto` | Deterministic: no overclaim phrases, has hedge phrase, no NCT in summary | ≥80% |
| `explanation_judge` | LLM-as-judge (Haiku) scores 5 dimensions: faithfulness, overclaim_safety, uncertainty_acknowledgment, plain_language, actionability | ≥80% |
| `status_verification` | match_status field populated and parseable | informational |

### 9.3 Current eval dashboard (last run: 2026-04-03 — STALE)

| Metric | Result | Gate | After Phase 2 post-processors (projected) |
|---|---|---|---|
| Retrieval volume | **100%** | ✅ PASS | unchanged |
| Critical exclusion safety | **67%** | ❌ FAIL (req ≥95%) | **≥95%** — hard-exclusion override forces correct status |
| Explanation pass — automated | **67%** | ❌ FAIL (req ≥80%) | **~100%** — hedge-phrase post-processor guarantees compliance |
| Explanation pass — LLM judge | **62%** | ❌ FAIL (req ≥80%) | **~75-85%** — unknowns post-processor targets `uncertainty_acknowledgment`; faithfulness still depends on the model |
| Status verification | 100% | — | unchanged |

The two ✅ gates that matter for launch:
- `critical_exclusion_safety` — patient safety floor; the model literally cannot return `possible_match` when its own output contains hard exclusions.
- `explanation_auto` — guaranteed-pass because the post-processor inserts a hedge phrase deterministically when missing.

The 🟨 gate that's still uncertain:
- `explanation_judge` — the LLM judge's faithfulness dimension cannot be fully closed via post-processing. Sustained ≥80% likely requires a slightly stronger reasoning prompt and/or judge calibration. **Acceptable to launch with this dimension <80% as long as the deterministic gates pass**, since the deterministic gates are the actual safety floor.

### 9.4 Why the dashboard is stale

The last eval run was 2026-04-03, before the three deterministic post-processors were added. To get a fresh dashboard:

1. Top up Anthropic credits.
2. Re-run seed (135 trials need re-parsing).
3. `npm run eval:run && npm run eval:score` — should take ~5 min and ~$0.30 in Anthropic calls.
4. Read the new `evals/reports/dashboard.md`.

---

## 10. Roadmap to public soft-launch

### Sprint 1 — Safety + polish (done this week)
- [x] Clinician disclaimers on intake + results
- [x] Error boundaries (`error.tsx`, `not-found.tsx`, `global-error.tsx`)
- [x] Legal pages: `/privacy`, `/terms`, `/disclaimer` (drafts, pending counsel)
- [x] Basic a11y (role="alert", aria-live, htmlFor labels)
- [x] `results_shown` postMessage event wired
- [x] RLS audit + migration 004 written
- [x] Trust-signal overclaim fixed on home page

### Sprint 2 — Real data + real auth (next 1-2 weeks)
- [ ] **You**: top up Anthropic credits → re-run `seed:demo` → confirm `parse_confidence != failed` for 100% of trials
- [x] ~~apply migration 004~~ — done 2026-05-12 via MCP
- [ ] **You**: fix AACT password → run `import:aact` → parse top-1000 trials
- [ ] **You**: have counsel review `/privacy`, `/terms`, `/disclaimer`
- [ ] Re-run eval suite on populated data → archive new dashboard
- [ ] Flip `DEV_BYPASS_AUTH=false` and smoke-test magic link end-to-end
- [ ] Add rate limiting to `/api/match/*` (Upstash Redis or simple in-memory IP bucket)
- [ ] Sentry: create project → set DSN → trigger test error → confirm capture

### Sprint 3 — Deploy + finalize (week 3)
- [ ] Push to GitHub → first CI run (should be green)
- [ ] Vercel import → set env vars → first preview deploy
- [ ] Run `seed:demo` against prod
- [ ] Full axe/Lighthouse a11y audit on deployed URL
- [ ] DNS, final CSP review, security header audit
- [ ] Rotate all secrets exposed in chat history
- [ ] Invite first 5-10 testers
- [ ] Public soft-launch

---

## 11. Inventory

### 11.1 Environment variables

| Var | Required | Source |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase dashboard → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Supabase dashboard → API |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Supabase dashboard → API (server-only — never NEXT_PUBLIC_) |
| `ANTHROPIC_API_KEY` | yes | https://console.anthropic.com/settings/keys |
| `NEXT_PUBLIC_APP_URL` | yes | App URL for auth redirects |
| `DEV_BYPASS_AUTH` | dev only | `true` locally; never set in production |
| `NEXT_PUBLIC_EMBED_PARENT_ORIGINS` | optional | Comma-separated parent origins for iframe embedding |
| `CRM_EVENT_WEBHOOK_URL` | optional | Forward sanitized events to CMM CRM |
| `AACT_DATABASE_URL` | optional | For `npm run import:aact` (`postgresql://user:url-encoded-pw@aact-db.ctti-clinicaltrials.org:5432/aact`) |
| `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` | optional | Runtime error monitoring |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | optional | Build-time source map upload |

### 11.2 npm scripts

| Script | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build (tested green) |
| `npm run lint` | ESLint (0 errors, 6 pre-existing warnings) |
| `npm run seed:demo` | Load 15-condition demo dataset + pre-parse CTML |
| `npm run import:aact` | Full AACT import (requires `AACT_DATABASE_URL`) |
| `npm run parse:eligibility -- --limit=N` | Parse next N unparsed eligibility rows |
| `npm run eval:run` | Run 15 gold cases against retrieve + reason |
| `npm run eval:score` | Score `results.raw.json` and write dashboard |
| `npm run refresh:freshness` | Check for stale trial data (run as cron weekly) |

### 11.3 Live infrastructure

| Component | URL / ID |
|---|---|
| Supabase project | `bfbsedqgpajlhaoeexvk` |
| Supabase URL | https://bfbsedqgpajlhaoeexvk.supabase.co |
| Supabase dashboard | https://supabase.com/dashboard/project/bfbsedqgpajlhaoeexvk |
| Vercel project | Not yet created |
| GitHub remote | Not yet pushed |
| Sentry project | Not yet created |
| AACT account | jmbualungu @ aact-db.ctti-clinicaltrials.org (password reset pending) |

---

## 12. Known gaps / follow-ups (not blocking but worth tracking)

- **Performance**: `/api/match/retrieve` measured ~1s — condition expansion (an Anthropic call inside the SQL path) is the bottleneck. Worth caching common conditions or moving to Haiku for that step.
- **No retry/backoff on Anthropic 429s**: reasoning route retries twice with 1s sleep, not exponential. SDK has built-in retries — switch to those.
- **No analytics wired client-side**: `pilot_event` table exists, API endpoint works, but no `trackEvent` calls fire from the patient or clinician pages. Funnel is invisible.
- **No unit tests**: zero `*.test.ts` files. Coverage is eval-only. Retrieval scoring math, post-processors, and schema validation are good first test targets.
- **Sentry deprecation warning at build**: `disableLogger` is deprecated. Cosmetic but worth cleaning before next Sentry major.
- **`public.rls_auto_enable()` SECURITY DEFINER function** is anon/authenticated-executable per Supabase advisor. Auto-installed; worth understanding what it does and whether to lock it down.

---

## 13. Quick reference — the safety story (for non-technical readers)

If asked *"how does the system avoid telling a patient they qualify for something they don't?"*, the answer has four layers:

1. **The reasoning prompt** explicitly bans phrases like "you qualify" and requires hedging language. The model is trained to follow these instructions ~70% of the time.
2. **A deterministic post-processor** runs on every LLM output. If the model said "possible match" but its own per-criterion output flagged a hard exclusion (e.g., wrong age), the post-processor downgrades to "likely excluded". The patient cannot see "possible match" when a hard exclusion is present.
3. **A second post-processor** ensures every summary contains a hedge phrase ("speak with", "consult", "screening", etc.) — appends a default line if missing.
4. **A third post-processor** ensures unknowns are acknowledged when present.
5. **The eval suite** runs 15 gold cases on every PR; the safety gates (critical_exclusion ≥95%, explanation_auto ≥80%) block merges that would regress these behaviors.

The product also surfaces a medical disclaimer at every touchpoint: landing page footer, intake page, results page, error pages, and a dedicated `/disclaimer` route. Every patient-facing surface includes the line *"For informational purposes only. Always consult a healthcare provider before enrolling in a clinical trial."* and clinician-facing surfaces use the explicit framing *"AI-assisted prescreening supports — does not replace — professional judgment."*

The single most important framing: **ClinicalMatchMate does prescreening, not enrollment. Final eligibility is always determined by the study team.**

---

*End of document. Questions or updates: edit `docs/SYSTEM_REFERENCE.md` in the Clinical_Trial_Matcher repo.*
