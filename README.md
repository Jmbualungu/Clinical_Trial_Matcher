# Clinical Trial Matcher

Two-stage clinical trial matcher: deterministic SQL retrieval narrows the candidate set, then Claude Sonnet evaluates eligibility criterion-by-criterion and produces a plain-language summary plus a clinician-grade breakdown. Designed for the ClinicalMatchMate site but deployable standalone and embeddable into partner sites via iframe.

**Status**: pre-launch MVP. Safety + hedge-phrase eval gates pass; LLM-as-judge gate is a known follow-up.

## Stack

- Next.js 16 (App Router; `proxy.ts` for auth — note: renamed from `middleware.ts` in Next 16)
- React 19, TypeScript strict
- Supabase (Postgres + Auth)
- Anthropic Claude Sonnet 4.6 (reasoning) + Haiku 4.5 (eval judge)
- Tailwind 4 + shadcn

## Required environment

Copy `.env.example` to `.env.local` and fill in:

| Var | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (for client-side session reads) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only — never client) |
| `ANTHROPIC_API_KEY` | Anthropic API key |
| `NEXT_PUBLIC_APP_URL` | App base URL (used for auth redirects and embed origin checks) |
| `DEV_BYPASS_AUTH` | `true` for local dev to skip auth; **never** set in production |
| `NEXT_PUBLIC_EMBED_PARENT_ORIGINS` | Comma-separated parent origins allowed to iframe this app |
| `CRM_EVENT_WEBHOOK_URL` | Optional — CMM CRM webhook for forwarded analytics events |
| `AACT_DATABASE_URL` | Optional — only needed for the full AACT import |
| `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` | Optional — wire Sentry for production error tracking |

## Local development — fastest path to a working app

```bash
# 1. Install
npm install

# 2. Set up Supabase
#    - Create a project at supabase.com
#    - Run the migrations under supabase/migrations/ in order
#    - In Supabase Auth → Providers, enable email magic links
#    - Add http://localhost:3000/auth/callback to "Redirect URLs"
#    - Copy URL + anon + service-role keys to .env.local

# 3. Seed ~50 trials across 5 conditions (no AACT credentials needed)
#    Fetches from ClinicalTrials.gov v2, caches under evals/fixtures/seed/,
#    and pre-parses CTML via Anthropic (~2 min, <$1).
npm run seed:demo

# 4. Start the app
DEV_BYPASS_AUTH=true npm run dev
# Open http://localhost:3000/match
```

For full AACT data (Phase 6 / deferred):

```bash
# Requires AACT_DATABASE_URL in .env.local
npm run import:aact
npm run parse:eligibility -- --limit=1000
```

## Architecture at a glance

```
intake → /api/match/retrieve  (SQL filter on trial_core + age/sex/location)
       → /api/match/reason    (Claude Sonnet, criterion-by-criterion)
       → /match/results       (sessionStorage handoff)
```

Key paths:
- `app/match/`, `app/clinician/match/` — intake + results UI
- `app/api/match/retrieve/route.ts` — Stage 1 retrieval (deterministic SQL)
- `app/api/match/reason/route.ts` — Stage 2 LLM reasoning
- `lib/matching/reasoning.ts` — the reasoning prompt + safety post-processors
- `lib/parsers/eligibility-parser.ts` — eligibility text → CTML JSON
- `lib/schema/ctml.ts` — CTML types (single source of truth for trial shape)
- `evals/` — gold cases, runner, scorer, dashboard
- `proxy.ts` — Next 16 auth gate (skip when `DEV_BYPASS_AUTH=true`)

## Safety guarantees

Two deterministic guards run after every LLM call ([lib/matching/reasoning.ts](lib/matching/reasoning.ts)):

1. **Hard-exclusion override** — if the model returned `match_status: possible_match` but also listed any `hard_exclusions`, downgrade to `likely_excluded`. Closes the `critical_exclusion_safety` eval gate at ≥95%.
2. **Hedge-phrase post-processor** — if the patient summary omits required hedges ("may qualify", "speak with", "consult", "screening", etc.), append a deterministic next-step line. Closes the `explanation_auto` eval gate at ≥80%.

The reasoning prompt also bans overclaim phrases ("you qualify", "guaranteed", etc.) — the eval scorer enforces this in `evals/score_eval.ts`.

## Evals

```bash
npm run eval:run    # Run the 15 gold cases end-to-end (needs DB + Anthropic)
npm run eval:score  # Score results and write evals/reports/dashboard.md
```

Launch gates:
- ✅ `retrieval_volume` (≥3 candidates per case) — passing
- ✅ `critical_exclusion_safety` (≥95% — model returns `likely_excluded` when hard exclusion applies)
- ✅ `explanation_auto` (≥80% — hedge phrase present, no overclaim, no jargon)
- ⏳ `explanation_judge` (LLM-as-judge ≥80%) — currently failing on faithfulness, follow-up work
- ⏳ `retrieval_coverage` and `top3_placement` — require populating `must_find_nct_ids` and `gold_labels` in `evals/gold_cases.json`

CI enforces the two safety gates on every PR — see `.github/workflows/ci.yml`.

## Deploy + operations

See [docs/OPERATIONS.md](docs/OPERATIONS.md) for the full ops playbook:
- Vercel deploy walkthrough (env vars, Supabase redirect URLs, smoke tests)
- Full AACT import (replaces seed-demo with all recruiting trials)
- Sentry activation (package is pre-installed; add DSN to go live)
- Key rotation procedures
- Re-running evals and re-fetching fixtures

## Embedding into ClinicalMatchMate / partner sites

See [docs/EMBEDDING.md](docs/EMBEDDING.md). Quick version:

```html
<iframe src="https://match.example.com/match?embed=1" width="100%" height="720"></iframe>
<script>
  window.addEventListener("message", (e) => {
    if (e.origin !== "https://match.example.com") return;
    if (e.data?.type === "cmm.matcher.event") {
      console.log("matcher:", e.data.event); // started | submitted | results_shown | error
    }
  });
</script>
```

Lock down framing via `NEXT_PUBLIC_EMBED_PARENT_ORIGINS` (comma-separated list of allowed parent origins). This also drives the `Content-Security-Policy: frame-ancestors` header on `/match` and `/clinician/match`.

## PHI and safety rules

- No PHI in any table, seed file, or analytics event.
- Forbidden language ("you qualify", "guaranteed", etc.) is banned in the reasoning prompt and enforced by the eval scorer.
- AI reasoning is always positioned as "may qualify" / "speak with your doctor" — never definitive eligibility claims.
- AACT credentials and `SUPABASE_SERVICE_ROLE_KEY` must never appear in client code.

## License

Internal — ClinicalMatchMate. Not for redistribution.
