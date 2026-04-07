/**
 * Pilot analytics — lightweight anonymous event tracking.
 * Fires and forgets — never blocks the UI.
 * No PHI: only condition name, counts, and match status.
 */

type EventType =
  | "search_started"
  | "results_viewed"
  | "result_expanded"
  | "cta_clicked";

interface EventPayload {
  event_type: EventType;
  condition?: string;
  result_count?: number;
  nct_id?: string;
  match_status?: string;
  mode?: "patient" | "clinician";
}

function getSessionId(): string {
  if (typeof window === "undefined") return "server";
  let id = sessionStorage.getItem("cmm_session_id");
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem("cmm_session_id", id);
  }
  return id;
}

export function trackEvent(payload: EventPayload) {
  if (typeof window === "undefined") return;
  // Fire and forget — don't await, don't block
  fetch("/api/analytics/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, session_id: getSessionId() }),
  }).catch(() => {}); // Silently ignore errors — analytics must never break the app
}
