/**
 * Layered matcher — user-facing language safety (spec §2.5, §12 language rule).
 *
 * Enforces "potential match" framing on user-facing summaries.
 *
 * Hard rule: never say a patient "qualifies" or "is eligible".
 */

/** Phrases that must never appear in a user-facing summary. */
export const FORBIDDEN_PHRASES = [
  "you qualify",
  "you are eligible",
  "you're eligible",
  "you will be accepted",
  "you are accepted",
  "guaranteed",
  "definitely eligible",
  "qualifies",
  "is eligible",
];

/** At least one of these must appear (hedge + next-step framing). */
export const HEDGE_PHRASES = [
  "may be relevant",
  "potential match",
  "may qualify",
  "might qualify",
  "could qualify",
  "worth discussing",
  "speak with",
  "talk to",
  "consult",
  "contact",
  "study team",
  "research team",
  "screening",
  "more information",
];

const NEXT_STEP_SENTENCE =
  " Eligibility must be confirmed by the study team — speak with your clinician or the research team for more information.";

/**
 * Enforce potential-match framing on a generated summary. Strips/neutralizes
 * forbidden phrasing and guarantees at least one hedge phrase is present.
 */
export function enforcePotentialMatchFraming(summary: string): string {
  let out = (summary ?? "").trim();

  // Neutralize forbidden "qualifies/eligible" phrasing defensively.
  out = out.replace(/\byou (?:are|'re) eligible\b/gi, "you may be a potential match");
  out = out.replace(/\byou qualify\b/gi, "you may qualify");
  out = out.replace(/\bqualifies\b/gi, "may qualify");
  out = out.replace(/\bis eligible\b/gi, "may be a potential match");

  if (!HEDGE_PHRASES.some((p) => out.toLowerCase().includes(p))) {
    out = out.replace(/\.?\s*$/, ".") + NEXT_STEP_SENTENCE;
  }
  return out.trim();
}

/** Returns the forbidden phrases present in a string (empty = clean). */
export function findForbiddenPhrases(summary: string): string[] {
  const lower = (summary ?? "").toLowerCase();
  // "may qualify" / "could qualify" are allowed even though they contain
  // "qualif…"; only flag the bare forbidden forms.
  return FORBIDDEN_PHRASES.filter((p) => lower.includes(p));
}
