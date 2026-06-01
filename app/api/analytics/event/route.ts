import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

const ALLOWED_EVENTS = new Set([
  "search_started", "results_viewed", "result_expanded", "cta_clicked",
]);

/**
 * If a crm_session_token is provided AND CRM_EVENT_WEBHOOK_URL is configured,
 * forward a sanitized event payload to the CMM CRM. Strips all PHI / free-text
 * intake values — only event type, mode, match_status, result_count, and the
 * opaque tokens flow through. Failures are swallowed so analytics never breaks
 * the user flow.
 */
async function forwardToCrm(payload: {
  event_type: string;
  session_id: string;
  crm_session_token: string;
  mode: "patient" | "clinician";
  match_status?: string | null;
  result_count?: number | null;
  outcome?: string | null;
}) {
  const url = process.env.CRM_EVENT_WEBHOOK_URL;
  if (!url) return;

  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        source: "clinical-trial-matcher",
        timestamp: new Date().toISOString(),
      }),
      keepalive: true,
    });
  } catch {
    // Never surface webhook errors to the client
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!ALLOWED_EVENTS.has(body.event_type)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const sessionId = String(body.session_id ?? "unknown").slice(0, 64);
    const eventType = body.event_type;
    const mode: "patient" | "clinician" = body.mode === "clinician" ? "clinician" : "patient";
    const matchStatus = body.match_status ?? null;
    const resultCount = typeof body.result_count === "number" ? body.result_count : null;

    const supabase = createServiceClient();
    await supabase.from("pilot_event").insert({
      session_id: sessionId,
      event_type: eventType,
      condition: body.condition ? String(body.condition).slice(0, 100) : null,
      result_count: resultCount,
      nct_id: body.nct_id ? String(body.nct_id).slice(0, 20) : null,
      match_status: matchStatus,
      mode,
    });

    const crmToken = body.crm_session_token
      ? String(body.crm_session_token).slice(0, 128)
      : null;
    if (crmToken) {
      await forwardToCrm({
        event_type: eventType,
        session_id: sessionId,
        crm_session_token: crmToken,
        mode,
        match_status: matchStatus,
        result_count: resultCount,
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    // Never surface analytics errors to the client
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
