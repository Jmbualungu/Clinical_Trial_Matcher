/**
 * Client-side helper for postMessage events fired by the matcher when it's
 * mounted inside an iframe (`?embed=1` query). The parent page can listen for
 * `cmm.matcher.event` messages to drive its own UI (e.g. closing the iframe
 * on completion, showing a thank-you screen, forwarding to its own analytics).
 *
 * The receiver should validate `event.origin` against the matcher's deployed
 * origin before trusting the payload.
 */

export type MatcherEventType =
  | "started"
  | "submitted"
  | "results_shown"
  | "error";

export interface MatcherEvent {
  type: "cmm.matcher.event";
  event: MatcherEventType;
  mode?: "patient" | "clinician";
  payload?: Record<string, unknown>;
  timestamp: string;
}

const ALLOWED_PARENT_ORIGINS = (
  process.env.NEXT_PUBLIC_EMBED_PARENT_ORIGINS ?? ""
)
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

export function isEmbedMode(searchParams: URLSearchParams | null): boolean {
  return searchParams?.get("embed") === "1";
}

/**
 * Browser-only embed-mode check. Returns true when the page is loaded with
 * `?embed=1`. Use inside useEffect — `window` is not available during SSR.
 */
export function isEmbedModeFromWindow(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("embed") === "1";
}

export function emitMatcherEvent(
  event: MatcherEventType,
  options?: {
    mode?: "patient" | "clinician";
    payload?: Record<string, unknown>;
  }
): void {
  if (typeof window === "undefined" || window.parent === window) return;

  const message: MatcherEvent = {
    type: "cmm.matcher.event",
    event,
    mode: options?.mode,
    payload: options?.payload,
    timestamp: new Date().toISOString(),
  };

  // If allowed origins are configured, target each one; otherwise broadcast
  // with a wildcard (parent will still need to validate event.origin).
  if (ALLOWED_PARENT_ORIGINS.length === 0) {
    window.parent.postMessage(message, "*");
    return;
  }
  for (const origin of ALLOWED_PARENT_ORIGINS) {
    try {
      window.parent.postMessage(message, origin);
    } catch {
      // Bad origin — skip silently
    }
  }
}
