# Operations Guide

Step-by-step recipes for everything beyond local dev: full data import, deploy, error monitoring, and key rotation.

---

## Full AACT import (replaces seed-demo with real recruiting-trial data)

`npm run seed:demo` loads ~150 trials across 15 conditions — enough for demos and eval. For production you want the full AACT dataset (~500k trials, all recruiting plus historical).

### 1. Get AACT credentials

AACT (Aggregate Analysis of ClinicalTrials.gov) is operated by CTTI and is free.

- Register: https://aact.ctti-clinicaltrials.org/users/sign_up
- After confirming your email, your DB credentials are: host `aact-db.ctti-clinicaltrials.org`, port `5432`, db `aact`, user = your registered email/username, password = the one you set on sign-up.
- Connection-string format (paste into `.env.local`):
  ```
  AACT_DATABASE_URL=postgresql://your_username:your_password@aact-db.ctti-clinicaltrials.org:5432/aact
  ```

### 2. Run the import

```powershell
# From Clinical_Trial_Matcher/
npm run import:aact
```

This pulls every recruiting study from AACT into your Supabase `trial_core`, `trial_site`, `trial_eligibility_raw` tables. Takes 10–20 minutes depending on network. Free (no API costs).

### 3. Parse eligibility into CTML (LLM step)

The reasoning API needs `trial_eligibility_structured` populated. Run in batches:

```powershell
npm run parse:eligibility -- --limit=1000   # ~$2–3 in Anthropic calls
# Repeat as needed; the script skips already-parsed rows.
```

For a full 500k-trial parse you'd budget ~$1000 in Anthropic calls. Most demos only need the top-N most active recruiting trials parsed — start with 1000 and grow as your traffic warrants.

### 4. Schedule freshness checks

```powershell
npm run refresh:freshness
```

Wire this as a weekly Vercel cron (or GitHub Actions schedule) so trials that close get marked stale.

---

## Deploy to Vercel

The repo is Vercel-native — no `vercel.json` needed. Auto-detect handles Next.js 16 + Turbopack + the Sentry wrapper.

### 1. Push to a Git remote

```powershell
git remote add origin git@github.com:<your-org>/Clinical_Trial_Matcher.git
git push -u origin main
```

### 2. Import to Vercel

- Go to https://vercel.com/new → **Import Git Repository** → select the repo.
- Framework preset: **Next.js** (auto-detected).
- Build command: default (`next build`).
- Output directory: default.

### 3. Set environment variables

In Vercel **Settings → Environment Variables**, set everything from `.env.example` *except* `DEV_BYPASS_AUTH` (or set it to `false`):

| Name | Value source |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://bfbsedqgpajlhaoeexvk.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase dashboard → API settings |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase dashboard → API settings (server-only — **do not** prefix with NEXT_PUBLIC_) |
| `ANTHROPIC_API_KEY` | Anthropic console → API keys |
| `NEXT_PUBLIC_APP_URL` | Your Vercel domain, e.g. `https://match.clinicalmatchmate.com` |
| `DEV_BYPASS_AUTH` | `false` (or leave unset) |
| `NEXT_PUBLIC_EMBED_PARENT_ORIGINS` | Comma-separated parent origins you want to allow embedding, e.g. `https://clinicalmatchmate.com` |
| `CRM_EVENT_WEBHOOK_URL` | CMM CRM ingest URL (optional) |
| `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` | Sentry project keys (optional) |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | Sentry → settings → integrations → Vercel (optional, enables source map upload during build) |

### 4. Update Supabase Auth redirect URLs

In https://supabase.com/dashboard/project/bfbsedqgpajlhaoeexvk/auth/url-configuration:

- **Site URL**: `https://<your-vercel-domain>`
- **Redirect URLs**: add `https://<your-vercel-domain>/auth/callback` (plus `http://localhost:3000/auth/callback` for local dev)

### 5. Deploy + smoke test

After the first push, Vercel deploys automatically on every push to `main`. Smoke-test the live URL:

1. Visit `/match`, complete the patient flow with "type 2 diabetes", verify results render with hedge phrases in summaries.
2. Visit `/clinician/match`, complete the clinician flow, verify the criteria table renders.
3. Open browser devtools → Network tab → confirm `/api/match/retrieve` and `/api/match/reason` return 200.
4. (If Sentry DSN set) trigger an error intentionally and confirm it shows up in Sentry.

---

## Sentry — going live after install

The package and scaffolding are already in place. To activate:

### 1. Create a Sentry project

- Go to https://sentry.io and create a project: platform = **Next.js**.
- Copy the DSN it shows you. It looks like `https://abc123@o12345.ingest.us.sentry.io/67890`.

### 2. Add DSNs to env

Local (`.env.local`):
```
SENTRY_DSN=https://abc123@o12345.ingest.us.sentry.io/67890
NEXT_PUBLIC_SENTRY_DSN=https://abc123@o12345.ingest.us.sentry.io/67890
```

Vercel: paste the same values in **Settings → Environment Variables**.

### 3. (Optional) Enable source map upload

Source maps make production stack traces readable. Skip for MVP — you can read minified traces and add this later.

To enable:
- Create a Sentry auth token at https://sentry.io/settings/account/api/auth-tokens/ with `project:releases` and `org:read` scopes.
- Set `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` in Vercel env vars.

Once those are set, every Vercel build uploads source maps automatically — no other config needed.

---

## Key rotation

If a key ever gets exposed (in chat, in a Slack message, accidentally committed), rotate it. Procedure:

| Key | Where to rotate | Where to update |
|---|---|---|
| Anthropic | https://console.anthropic.com/settings/keys — **Revoke** the leaked key, **Create** a new one with the same name | `.env.local` locally + Vercel env vars + restart dev server / redeploy |
| Supabase service role | https://supabase.com/dashboard/project/bfbsedqgpajlhaoeexvk/settings/api → **Reset service_role secret** | `.env.local` + Vercel env vars + redeploy |
| Supabase anon | Same panel → **Reset anon public** | `.env.local` + Vercel env vars + redeploy |
| Sentry DSN | https://sentry.io → project → **Client Keys (DSN)** → revoke/rotate | `.env.local` + Vercel env vars + redeploy |
| Sentry auth token | https://sentry.io/settings/account/api/auth-tokens/ → revoke | Vercel env vars only |

After Anthropic key rotation, you can verify the new key with the smoke-test snippet from the project README.

If a key was committed to git (it shouldn't be — `.env.local` is gitignored — but accidents happen), also `git push --force` after a `git filter-repo` or `bfg` to scrub history. **Rotate the key first**; cleaning history doesn't help if the key is already cached on GitHub's servers.

---

## Common ops

### Re-run safety evals manually

```powershell
npm run eval:run        # populates evals/reports/results.raw.json
npm run eval:score      # writes report.json + dashboard.md
```

CI runs `eval:score` against the committed `results.raw.json` on every PR — see [`.github/workflows/ci.yml`](../.github/workflows/ci.yml). The two safety gates (`critical_exclusion_safety`, `explanation_auto`) are enforced; PRs that regress them fail.

### Re-fetch ClinicalTrials.gov fixtures

If a seed condition starts returning stale or wrong data:

```powershell
npm run seed:demo -- --refresh
```

This skips the cache and re-pulls from the live v2 API.

### Database migrations going forward

Always use the Supabase CLI to keep `supabase_migrations.schema_migrations` in sync:

```powershell
supabase migration new <descriptive_name>      # creates a new SQL file
# edit the file
supabase db push                                # applies to the linked project
```

Never edit existing migration files after they're applied.
