import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

const ALLOWED_EVENTS = new Set([
  "search_started", "results_viewed", "result_expanded", "cta_clicked",
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!ALLOWED_EVENTS.has(body.event_type)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const supabase = createServiceClient();
    await supabase.from("pilot_event").insert({
      session_id: String(body.session_id ?? "unknown").slice(0, 64),
      event_type: body.event_type,
      condition: body.condition ? String(body.condition).slice(0, 100) : null,
      result_count: body.result_count ?? null,
      nct_id: body.nct_id ? String(body.nct_id).slice(0, 20) : null,
      match_status: body.match_status ?? null,
      mode: body.mode === "clinician" ? "clinician" : "patient",
    });

    return NextResponse.json({ ok: true });
  } catch {
    // Never surface analytics errors to the client
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
