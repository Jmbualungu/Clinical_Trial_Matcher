/**
 * Layered matcher — normalization (spec §3 step 1, §12 task 6).
 *
 * Builds `TrialNormalized` from the existing curated tables (trial_core +
 * trial_eligibility_raw + trial_site) and `PatientFacts` from form input.
 * No LLM, no DB writes.
 */

import type { TrialNormalized, TrialLocation, PatientFacts } from "./types";

/** Row shapes as read from the existing curated tables. */
export interface TrialCoreRow {
  nct_id: string;
  title: string;
  brief_title?: string | null;
  status: string;
  phase?: string | null;
  sponsor?: string | null;
  brief_summary?: string | null;
  condition_cluster?: string[] | null;
}

export interface TrialEligibilityRawRow {
  nct_id: string;
  raw_criteria_text?: string | null;
  min_age?: string | null;
  max_age?: string | null;
  sex?: string | null;
  accepts_healthy_volunteers?: boolean | null;
}

export interface TrialSiteRow {
  nct_id: string;
  facility_name?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  zip?: string | null;
  lat?: number | string | null;
  lng?: number | string | null;
  is_recruiting?: boolean | null;
}

/** Parse AACT-style age strings ("65 years", "6 months", "N/A") to years. */
export function parseAgeYears(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const s = raw.trim().toLowerCase();
  if (s === "n/a" || s === "none" || s === "") return null;
  const m = s.match(/(\d+(?:\.\d+)?)\s*(year|month|week|day)?/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  if (Number.isNaN(n)) return null;
  switch (m[2]) {
    case "month":
      return n / 12;
    case "week":
      return n / 52;
    case "day":
      return n / 365;
    default:
      return n; // years (default unit in AACT)
  }
}

function normalizeSex(raw: string | null | undefined): TrialNormalized["sex"] {
  const s = (raw ?? "ALL").toUpperCase();
  if (s === "MALE") return "male";
  if (s === "FEMALE") return "female";
  return "all";
}

function toNum(v: number | string | null | undefined): number | null {
  if (v === null || v === undefined) return null;
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isNaN(n) ? null : n;
}

/**
 * Split a raw eligibility blob into inclusion/exclusion halves. AACT criteria
 * commonly use "Inclusion Criteria:" / "Exclusion Criteria:" headers.
 */
export function splitInclusionExclusion(raw: string): {
  inclusion_text: string;
  exclusion_text: string;
} {
  if (!raw) return { inclusion_text: "", exclusion_text: "" };
  const exclIdx = raw.search(/exclusion criteria\s*:?/i);
  if (exclIdx === -1) return { inclusion_text: raw, exclusion_text: "" };
  const inclusion_text = raw.slice(0, exclIdx);
  const exclusion_text = raw.slice(exclIdx);
  return { inclusion_text, exclusion_text };
}

export function normalizeTrial(
  core: TrialCoreRow,
  rawElig: TrialEligibilityRawRow | null,
  sites: TrialSiteRow[]
): TrialNormalized {
  const raw = rawElig?.raw_criteria_text ?? "";
  const { inclusion_text, exclusion_text } = splitInclusionExclusion(raw);

  const locations: TrialLocation[] = (sites ?? []).map((s) => ({
    facility_name: s.facility_name ?? null,
    city: s.city ?? null,
    state: s.state ?? null,
    country: s.country ?? null,
    zip: s.zip ?? null,
    lat: toNum(s.lat),
    lng: toNum(s.lng),
    is_recruiting: Boolean(s.is_recruiting),
  }));

  return {
    nct_id: core.nct_id,
    title: core.title ?? core.brief_title ?? core.nct_id,
    status: core.status,
    conditions: core.condition_cluster ?? [],
    interventions: [], // not in curated tables; left empty for v0.2 pilot
    phases: core.phase ? [core.phase] : [],
    locations,
    min_age: parseAgeYears(rawElig?.min_age),
    max_age: parseAgeYears(rawElig?.max_age),
    sex: normalizeSex(rawElig?.sex),
    accepts_healthy_volunteers: rawElig?.accepts_healthy_volunteers ?? null,
    eligibility_text_raw: raw,
    inclusion_text,
    exclusion_text,
  };
}

/**
 * Form input accepted by normalizePatientProfile. Superset-friendly: a simple
 * patient-profile shape plus the richer layered fields. Anything missing
 * becomes null/empty.
 */
export interface PatientFormInput {
  age?: number | null;
  sex?: string | null;
  pregnant?: boolean | null;
  conditions?: string[];
  condition_stage?: string | null;
  comorbidities?: string[];
  biomarkers?: Record<string, string>;
  prior_treatments?: string[];
  medications?: string[];
  labs?: Record<string, number>;
  lab_values?: Record<string, string | number>; // live UserProfile shape
  zip?: string | null;
  location?: { city?: string; state?: string; zip?: string; lat?: number | null; lng?: number | null };
  travel_radius_miles?: number | null;
  preferences?: Record<string, boolean>;
}

function coerceLabs(
  labs?: Record<string, number>,
  labValues?: Record<string, string | number>
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(labs ?? {})) {
    if (typeof v === "number" && !Number.isNaN(v)) out[k] = v;
  }
  for (const [k, v] of Object.entries(labValues ?? {})) {
    const n = typeof v === "number" ? v : parseFloat(String(v).replace(/,/g, ""));
    if (!Number.isNaN(n)) out[k] = n;
  }
  return out;
}

export function normalizePatientProfile(input: PatientFormInput): PatientFacts {
  const sexRaw = (input.sex ?? "").toLowerCase();
  const sex = sexRaw === "male" ? "male" : sexRaw === "female" ? "female" : null;

  return {
    age: input.age ?? null,
    sex,
    pregnant: input.pregnant ?? null,
    conditions: input.conditions ?? [],
    condition_stage: input.condition_stage ?? null,
    comorbidities: input.comorbidities ?? [],
    biomarkers: input.biomarkers ?? {},
    prior_treatments: input.prior_treatments ?? [],
    medications: input.medications ?? [],
    labs: coerceLabs(input.labs, input.lab_values),
    zip: input.zip ?? input.location?.zip ?? null,
    lat: input.location?.lat ?? null,
    lng: input.location?.lng ?? null,
    travel_radius_miles: input.travel_radius_miles ?? null,
    preferences: input.preferences ?? {},
  };
}

// ──────────────────────────────────────────────
// Live ClinicalMatchMate `public.trials` adapter (project dnpddhkcmwswmcienbbu).
// The app owns this table + its ingestion; the layered matcher only READS it.
// ──────────────────────────────────────────────

/** Row shape of the live app's denormalized `public.trials` table. */
export interface AppTrialRow {
  nct_id: string | null;
  title?: string | null;
  brief_title?: string | null;
  status?: string | null;
  condition?: string | null;
  phase?: string | null;
  age_min?: number | null;
  age_max?: number | null;
  gender?: string | null;
  inclusion_criteria?: string[] | null;
  exclusion_criteria?: string[] | null;
  eligibility_criteria?: string | null;
  criteria_text?: string | null;
  location_city?: string | null;
  location_state?: string | null;
  location_country?: string | null;
  location_lat?: number | null;
  location_lng?: number | null;
}

function normalizeAppSex(gender: string | null | undefined): TrialNormalized["sex"] {
  const g = (gender ?? "").toLowerCase();
  if (g === "male" || g === "m") return "male";
  if (g === "female" || g === "f") return "female";
  return "all";
}

/** Map a live `public.trials` row to the matcher's `TrialNormalized`. */
export function normalizeAppTrial(row: AppTrialRow): TrialNormalized {
  const inclusion_text = (row.inclusion_criteria ?? []).join("\n");
  const exclusion_text = (row.exclusion_criteria ?? []).join("\n");
  // Prefer the structured arrays; fall back to the free-text eligibility blob.
  const raw =
    row.eligibility_criteria ??
    row.criteria_text ??
    [inclusion_text && `Inclusion Criteria:\n${inclusion_text}`,
     exclusion_text && `Exclusion Criteria:\n${exclusion_text}`]
      .filter(Boolean)
      .join("\n\n");

  const hasLocation =
    row.location_city || row.location_state || row.location_country || row.location_lat != null;
  const locations: TrialLocation[] = hasLocation
    ? [{
        facility_name: null,
        city: row.location_city ?? null,
        state: row.location_state ?? null,
        country: row.location_country ?? null,
        zip: null,
        lat: row.location_lat ?? null,
        lng: row.location_lng ?? null,
        is_recruiting: String(row.status ?? "").toLowerCase().includes("recruit"),
      }]
    : [];

  return {
    nct_id: row.nct_id ?? "",
    title: row.title ?? row.brief_title ?? row.nct_id ?? "",
    status: row.status ?? "UNKNOWN",
    conditions: row.condition ? [row.condition] : [],
    interventions: [],
    phases: row.phase ? [row.phase] : [],
    locations,
    min_age: row.age_min ?? null,
    max_age: row.age_max ?? null,
    sex: normalizeAppSex(row.gender),
    accepts_healthy_volunteers: null,
    eligibility_text_raw: raw,
    inclusion_text: inclusion_text || (raw ? splitInclusionExclusion(raw).inclusion_text : ""),
    exclusion_text: exclusion_text || (raw ? splitInclusionExclusion(raw).exclusion_text : ""),
  };
}

/** Row shape of the live app's `public.intake_responses` table (subset we use). */
export interface IntakeRow {
  age?: number | null;
  biological_sex?: string | null;
  pregnancy_status?: string | null;
  condition?: string | null;
  severity?: string | null;
  biomarkers?: string | null;
  prior_treatments_list?: unknown;
  medications?: unknown;
  comorbidity_flags?: string[] | null;
  other_conditions?: unknown;
  zip_code?: string | null;
  location_lat?: number | null;
  location_lng?: number | null;
  travel_radius_miles?: number | null;
  key_exclusions?: string[] | null;
  remote_preference?: boolean | null;
}

/** Coerce a jsonb/array of strings-or-{name} objects into a string list. */
function coerceNameList(v: unknown): string[] {
  if (Array.isArray(v)) {
    return v
      .map((t) => (typeof t === "string" ? t : (t as { name?: string })?.name ?? ""))
      .filter(Boolean);
  }
  return [];
}

/** Parse a free-text biomarker string ("HER2 negative, EGFR positive") to a map. */
function parseBiomarkers(text: string | null | undefined): Record<string, string> {
  if (!text) return {};
  const out: Record<string, string> = {};
  for (const part of text.split(/[,;]+/)) {
    const m = part.trim().match(/^([A-Za-z0-9-]+)\s+(positive|negative|mutated|wild-?type|amplified|\+|-)/i);
    if (m) out[m[1].toUpperCase()] = m[2].toLowerCase();
  }
  return out;
}

/** Map a live `intake_responses` row to the matcher's `PatientFacts`. */
export function patientFactsFromIntake(row: IntakeRow): PatientFacts {
  const sexRaw = (row.biological_sex ?? "").toLowerCase();
  const sex = sexRaw.startsWith("male") || sexRaw === "m" ? "male"
    : sexRaw.startsWith("female") || sexRaw === "f" ? "female" : null;
  const preg = (row.pregnancy_status ?? "").toLowerCase();
  const pregnant = preg.includes("pregnant") && !preg.includes("not") ? true
    : preg.includes("not") || preg === "no" ? false : null;

  // Comorbidities = structured flags + free-listed other conditions + patient-
  // stated key exclusions. These let the LLM resolve exclusion criteria.
  const comorbidities = [
    ...(row.comorbidity_flags ?? []),
    ...coerceNameList(row.other_conditions),
    ...(row.key_exclusions ?? []),
  ].filter(Boolean);

  return {
    age: row.age ?? null,
    sex,
    pregnant,
    conditions: row.condition ? [row.condition] : [],
    condition_stage: row.severity ?? null,
    comorbidities,
    biomarkers: parseBiomarkers(row.biomarkers),
    prior_treatments: coerceNameList(row.prior_treatments_list),
    medications: coerceNameList(row.medications),
    labs: {},
    zip: row.zip_code ?? null,
    lat: row.location_lat ?? null,
    lng: row.location_lng ?? null,
    travel_radius_miles: row.travel_radius_miles ?? null,
    preferences: row.remote_preference != null ? { remote_visits_ok: row.remote_preference } : {},
  };
}
