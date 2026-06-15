/**
 * Fetch real recruiting trials from the public ClinicalTrials.gov v2 API and
 * write them to evals/fixtures/demo-trials.json in the app's `public.trials`
 * shape. Lets `npm run demo:layered` exercise the matcher on real eligibility
 * text with no DB / no secrets.
 *
 * Run: npx tsx scripts/fetch-demo-trials.ts   (npm run demo:fetch)
 */

import { writeFileSync } from "fs";
import { resolve } from "path";

// The three patient archetypes + distractors so the matcher must discriminate.
const CONDITIONS: { cond: string; n: number }[] = [
  { cond: "hypertension", n: 12 },        // common
  { cond: "breast cancer", n: 12 },       // cancer
  { cond: "von hippel-lindau", n: 20 },   // rare (≈17 recruiting; grab all)
  // distractors
  { cond: "lung cancer", n: 8 },
  { cond: "type 2 diabetes", n: 8 },
  { cond: "parkinson disease", n: 8 },
  { cond: "asthma", n: 8 },
];

interface DemoTrial {
  nct_id: string;
  title: string | null;
  brief_title: string | null;
  status: string | null;
  condition: string | null;
  phase: string | null;
  age_min: number | null;
  age_max: number | null;
  gender: string | null;
  inclusion_criteria: string[] | null;
  exclusion_criteria: string[] | null;
  eligibility_criteria: string | null;
  location_city: string | null;
  location_state: string | null;
  location_country: string | null;
}

function parseAgeYears(s: string | undefined): number | null {
  if (!s) return null;
  const m = s.match(/(\d+)\s*(year|month|week|day)/i);
  if (!m) return null;
  const n = parseInt(m[1]);
  switch (m[2].toLowerCase()) {
    case "month": return Math.round(n / 12);
    case "week": return Math.round(n / 52);
    case "day": return Math.round(n / 365);
    default: return n;
  }
}

function titleCasePhase(p: string | undefined): string | null {
  if (!p) return null;
  // "PHASE3" → "Phase 3", "NA" → "N/A"
  if (p === "NA") return "N/A";
  const m = p.match(/PHASE(\d)/);
  return m ? `Phase ${m[1]}` : p;
}

function mapSex(s: string | undefined): string {
  const g = (s ?? "ALL").toUpperCase();
  return g === "MALE" ? "Male" : g === "FEMALE" ? "Female" : "All";
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function transform(study: any): DemoTrial | null {
  const ps = study.protocolSection;
  if (!ps) return null;
  const id = ps.identificationModule ?? {};
  const elig = ps.eligibilityModule ?? {};
  const loc = ps.contactsLocationsModule?.locations?.[0] ?? {};
  if (!id.nctId) return null;
  return {
    nct_id: id.nctId,
    title: id.officialTitle ?? id.briefTitle ?? null,
    brief_title: id.briefTitle ?? null,
    status: ps.statusModule?.overallStatus ?? null,
    condition: ps.conditionsModule?.conditions?.[0] ?? null,
    phase: titleCasePhase(ps.designModule?.phases?.[0]),
    age_min: parseAgeYears(elig.minimumAge),
    age_max: parseAgeYears(elig.maximumAge),
    gender: mapSex(elig.sex),
    inclusion_criteria: null, // normalizeAppTrial splits eligibility_criteria text
    exclusion_criteria: null,
    eligibility_criteria: elig.eligibilityCriteria ?? null,
    location_city: loc.city ?? null,
    location_state: loc.state ?? null,
    location_country: loc.country ?? null,
  };
}

async function main() {
  const byNct = new Map<string, DemoTrial>();
  for (const { cond, n } of CONDITIONS) {
    const url =
      `https://clinicaltrials.gov/api/v2/studies?query.cond=${encodeURIComponent(cond)}` +
      `&filter.overallStatus=RECRUITING&pageSize=${n}`;
    process.stdout.write(`  ${cond}... `);
    const res = await fetch(url);
    if (!res.ok) {
      console.log(`HTTP ${res.status}`);
      continue;
    }
    const json = (await res.json()) as { studies?: unknown[] };
    let added = 0;
    for (const study of json.studies ?? []) {
      const t = transform(study);
      if (t && t.eligibility_criteria && !byNct.has(t.nct_id)) {
        byNct.set(t.nct_id, t);
        added++;
      }
    }
    console.log(`${added} trials`);
  }

  const trials = [...byNct.values()];
  const out = resolve(process.cwd(), "evals/fixtures/demo-trials.json");
  writeFileSync(out, JSON.stringify({ trials }, null, 2));
  console.log(`\nWrote ${trials.length} trials → evals/fixtures/demo-trials.json`);
}

main().catch((e) => {
  console.error("Fetch failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
