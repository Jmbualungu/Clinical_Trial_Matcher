# Embedding the Clinical Trial Matcher

The matcher is deployed as a standalone Next.js app, but it's designed to be embedded into the ClinicalMatchMate marketing site (or any partner site) via an iframe. This document covers:

- The iframe URL contract
- The `postMessage` event protocol
- The CRM analytics webhook (for ingesting sessions into CMM)
- CSP / `frame-ancestors` configuration on the matcher side

## Quick start — embed in any HTML page

```html
<iframe
  src="https://match.clinicalmatchmate.com/match?embed=1"
  width="100%"
  height="720"
  style="border:0;"
  allow="clipboard-write"
  title="Clinical Trial Matcher"
></iframe>

<script>
  window.addEventListener("message", (e) => {
    // ALWAYS validate the origin against the matcher's deployed URL.
    if (e.origin !== "https://match.clinicalmatchmate.com") return;
    if (e.data?.type !== "cmm.matcher.event") return;

    console.log("matcher event:", e.data.event, e.data);
    // e.data.event = "started" | "submitted" | "results_shown" | "error"
  });
</script>
```

## URL contract

| Path | Description |
|---|---|
| `/match?embed=1` | Patient flow (3-step intake → results). |
| `/clinician/match?embed=1` | Clinician flow (extended intake, criteria table on results). |

When `?embed=1` is set:
- The matcher hides its top `<nav>` chrome so it fits inside a partner layout.
- The `embed=1` flag is propagated to the results page on submit.
- The matcher emits `postMessage` events on lifecycle transitions (see below).

## postMessage event protocol

All events have this shape:

```ts
interface MatcherEvent {
  type: "cmm.matcher.event";
  event: "started" | "submitted" | "results_shown" | "error";
  mode?: "patient" | "clinician";
  payload?: Record<string, unknown>;
  timestamp: string;  // ISO-8601
}
```

| Event | When | Payload |
|---|---|---|
| `started` | Intake page mounts. | `{ mode }` |
| `submitted` | User submits intake, retrieval succeeds. | `{ candidate_count: number }` |
| `results_shown` | Results page mounts and renders. | `{}` *(emitted by results page — see below)* |
| `error` | Network / server error during retrieval. | `{ stage: "network" }` |

> **Note**: `results_shown` is emitted by the results page once the user reaches it. If you only need to know that retrieval succeeded, use `submitted`.

### Restricting the parent origin

By default, events are broadcast with `targetOrigin: "*"`. To lock them down, set `NEXT_PUBLIC_EMBED_PARENT_ORIGINS` on the matcher (comma-separated list of allowed parent origins). The matcher will then `postMessage` only to those origins.

The matcher also sets a `Content-Security-Policy: frame-ancestors` header on `/match` and `/clinician/match` that reflects the same allow-list — so unauthorized parents can't even render the iframe.

```bash
# On the matcher's Vercel project
NEXT_PUBLIC_EMBED_PARENT_ORIGINS=https://clinicalmatchmate.com,https://www.clinicalmatchmate.com
```

## CRM analytics webhook (for CMM ingestion)

The matcher persists anonymized session events to its own `pilot_event` table. When the request includes a `crm_session_token`, the matcher *also* forwards a sanitized payload to a webhook URL configured via `CRM_EVENT_WEBHOOK_URL`.

This is how the CMM CRM ingests matcher sessions into its own funnel.

### Forwarded payload

```ts
{
  source: "clinical-trial-matcher",
  event_type: "search_started" | "results_viewed" | "result_expanded" | "cta_clicked",
  session_id: string,            // opaque, generated client-side, no PII
  crm_session_token: string,     // opaque, passed in from the parent / CRM
  mode: "patient" | "clinician",
  match_status?: string | null,
  result_count?: number | null,
  timestamp: string              // ISO-8601
}
```

**Never forwarded**: condition text, NCT IDs, ages, locations, medications, free-text notes, or any user-provided value. The CRM gets enough to know that a session occurred and what tier it reached — nothing else.

### Wiring it up

1. On the parent page, generate a `crm_session_token` (any opaque string tied to the visitor's CRM record).
2. Pass it to the matcher via query param or postMessage; the matcher reads it from the analytics POST body.
3. Set `CRM_EVENT_WEBHOOK_URL` on the matcher to a CRM endpoint that ingests these events.
4. On the CRM side, verify the `source` field, look up the visitor by `crm_session_token`, and record the event.

## Local development

```bash
# Matcher
cd Clinical_Trial_Matcher
NEXT_PUBLIC_EMBED_PARENT_ORIGINS=http://localhost:4000 npm run dev
# Now serving the matcher at http://localhost:3000

# Parent (any static server)
# Serve an HTML page on http://localhost:4000 that contains the iframe snippet
# above, pointing src to http://localhost:3000/match?embed=1
```

To test the CRM webhook locally, set `CRM_EVENT_WEBHOOK_URL` to a `webhook.site` URL and watch incoming events.
