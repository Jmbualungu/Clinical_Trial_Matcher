/**
 * Layered matcher — geospatial distance (spec §2 location/distance).
 *
 * Pure haversine; no network. Patient lat/lng come from intake_responses
 * (location_lat/lng); trial site lat/lng from the app's trials. Distance feeds
 * the ranking score and the "within travel radius" preference — it is a
 * ranking/preference signal, never a hard exclusion.
 */

import type { PatientFacts, TrialLocation } from "./types";

const EARTH_RADIUS_MILES = 3958.8;

export function haversineMiles(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const lat1 = toRad(aLat);
  const lat2 = toRad(bLat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Distance (miles) to the nearest trial site with coordinates, or null if unknown. */
export function nearestSiteMiles(facts: PatientFacts, locations: TrialLocation[]): number | null {
  if (facts.lat == null || facts.lng == null) return null;
  let best: number | null = null;
  for (const loc of locations) {
    if (loc.lat == null || loc.lng == null) continue;
    const d = haversineMiles(facts.lat, facts.lng, loc.lat, loc.lng);
    if (best == null || d < best) best = d;
  }
  return best;
}
