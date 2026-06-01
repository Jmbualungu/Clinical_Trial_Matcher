/**
 * Seed-Demo loader
 *
 * Populates the database with ~50 recruiting trials across 5 conditions
 * from the public ClinicalTrials.gov v2 API. Caches API responses under
 * evals/fixtures/seed/ so the seed becomes deterministic after first run.
 * Pre-parses CTML for each trial so retrieval + reasoning return real
 * results without requiring the full AACT import.
 *
 * Run: npx tsx scripts/import/seed-demo.ts [--refresh]
 *   --refresh  Force re-fetch from the API even if cached fixtures exist.
 *
 * Env: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local"), override: true });

// If a non-Anthropic proxy URL is set (e.g. by a parent agent runtime),
// drop it so this script's SDK calls hit api.anthropic.com directly.
if (
  process.env.ANTHROPIC_BASE_URL &&
  !process.env.ANTHROPIC_BASE_URL.includes("api.anthropic.com")
) {
  delete process.env.ANTHROPIC_BASE_URL;
}

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { createClient } from "@supabase/supabase-js";
import { parseEligibility } from "@/lib/parsers/eligibility-parser";

// 15 conditions chosen to exercise every gold case in evals/gold_cases.json.
// Each pulls 10 recruiting trials → ~150 trials total after dedup (cross-condition overlap).
const SEED_CONDITIONS = [
  { slug: "type-2-diabetes", query: "type 2 diabetes" },
  { slug: "parkinsons", query: "Parkinson's disease" },
  { slug: "asthma", query: "asthma" },
  { slug: "breast-cancer", query: "breast cancer" },
  { slug: "depression", query: "major depressive disorder" },
  { slug: "lung-cancer", query: "non-small cell lung cancer" },
  { slug: "heart-failure", query: "heart failure" },
  { slug: "multiple-sclerosis", query: "multiple sclerosis" },
  { slug: "chronic-kidney-disease", query: "chronic kidney disease" },
  { slug: "ovarian-cancer", query: "ovarian cancer" },
  { slug: "prostate-cancer", query: "prostate cancer" },
  { slug: "fop", query: "fibrodysplasia ossificans progressiva" },
  { slug: "alzheimers", query: "Alzheimer's disease" },
  { slug: "obesity", query: "obesity" },
  { slug: "ischemic-stroke", query: "ischemic stroke" },
];

const PAGE_SIZE = 10;
const PARSE_RATE_LIMIT_MS = 500;
const FIXTURE_DIR = resolve(process.cwd(), "evals/fixtures/seed");

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface CtgovStudy {
  protocolSection: {
    identificationModule?: {
      nctId?: string;
      briefTitle?: string;
      officialTitle?: string;
    };
    statusModule?: { overallStatus?: string };
    descriptionModule?: { briefSummary?: string };
    sponsorCollaboratorsModule?: { leadSponsor?: { name?: string } };
    designModule?: { phases?: string[] };
    conditionsModule?: { conditions?: string[] };
    eligibilityModule?: {
      eligibilityCriteria?: string;
      minimumAge?: string;
      maximumAge?: string;
      sex?: string;
      healthyVolunteers?: string | boolean;
    };
    contactsLocationsModule?: {
      locations?: Array<{
        facility?: string;
        city?: string;
        state?: string;
        country?: string;
        zip?: string;
        status?: string;
      }>;
    };
  };
}

interface CtgovResponse {
  studies?: CtgovStudy[];
}

function normalizeSex(sex: string | undefined): "ALL" | "MALE" | "FEMALE" {
  const s = (sex ?? "").toUpperCase();
  if (s === "MALE") return "MALE";
  if (s === "FEMALE") return "FEMALE";
  return "ALL";
}

function normalizeStatus(status: string | undefined): string {
  return (status ?? "UNKNOWN").toUpperCase().replace(/\s+/g, "_");
}

function normalizePhase(phases: string[] | undefined): string | null {
  if (!phases?.length) return null;
  return phases[0].replace(/\s+/g, "_").toUpperCase();
}

function parseHealthyVolunteers(hv: string | boolean | undefined): boolean {
  if (typeof hv === "boolean") return hv;
  return String(hv ?? "").toLowerCase().includes("accept");
}

async function fetchFromApi(query: string): Promise<CtgovResponse> {
  const url = new URL("https://clinicaltrials.gov/api/v2/studies");
  url.searchParams.set("query.cond", query);
  url.searchParams.set("filter.overallStatus", "RECRUITING");
  url.searchParams.set("pageSize", String(PAGE_SIZE));
  url.searchParams.set("format", "json");

  const res = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`ClinicalTrials.gov API ${res.status}: ${res.statusText}`);
  }
  return (await res.json()) as CtgovResponse;
}

async function loadCondition(
  slug: string,
  query: string,
  refresh: boolean
): Promise<CtgovStudy[]> {
  const fixturePath = resolve(FIXTURE_DIR, `${slug}.json`);

  if (!refresh && existsSync(fixturePath)) {
    const cached = JSON.parse(readFileSync(fixturePath, "utf8")) as CtgovResponse;
    console.log(`  ↻ cached  ${slug} (${cached.studies?.length ?? 0} trials)`);
    return cached.studies ?? [];
  }

  console.log(`  ↓ fetching ${slug}...`);
  const data = await fetchFromApi(query);
  if (!existsSync(FIXTURE_DIR)) mkdirSync(FIXTURE_DIR, { recursive: true });
  writeFileSync(fixturePath, JSON.stringify(data, null, 2), "utf8");
  console.log(`     saved ${data.studies?.length ?? 0} trials → ${fixturePath}`);
  return data.studies ?? [];
}

async function main() {
  const refresh = process.argv.includes("--refresh");

  console.log(`Seed-demo loader — ${refresh ? "refreshing from API" : "using cached fixtures when available"}`);
  console.log(`Conditions: ${SEED_CONDITIONS.map((c) => c.slug).join(", ")}\n`);

  const allStudies: CtgovStudy[] = [];
  for (const { slug, query } of SEED_CONDITIONS) {
    const studies = await loadCondition(slug, query, refresh);
    allStudies.push(...studies);
  }

  // Deduplicate by nct_id (some trials cross conditions)
  const byNctId = new Map<string, CtgovStudy>();
  for (const s of allStudies) {
    const nct = s.protocolSection?.identificationModule?.nctId;
    if (nct && !byNctId.has(nct)) byNctId.set(nct, s);
  }
  const studies = Array.from(byNctId.values());
  console.log(`\n${studies.length} unique recruiting trials.\n`);

  // ── trial_core ──
  console.log("Upserting trial_core...");
  const coreRows = studies.map((s) => {
    const id = s.protocolSection.identificationModule ?? {};
    const desc = s.protocolSection.descriptionModule ?? {};
    const status = s.protocolSection.statusModule ?? {};
    const design = s.protocolSection.designModule ?? {};
    const sponsor = s.protocolSection.sponsorCollaboratorsModule?.leadSponsor;
    const conditions = s.protocolSection.conditionsModule?.conditions ?? [];

    return {
      nct_id: id.nctId,
      title: id.officialTitle ?? id.briefTitle ?? "(untitled)",
      brief_title: id.briefTitle ?? null,
      status: normalizeStatus(status.overallStatus),
      phase: normalizePhase(design.phases),
      sponsor: sponsor?.name ?? null,
      brief_summary: desc.briefSummary ?? null,
      condition_cluster: conditions,
      last_refresh_at: new Date().toISOString(),
    };
  });
  const { error: coreErr } = await supabase
    .from("trial_core")
    .upsert(coreRows, { onConflict: "nct_id" });
  if (coreErr) throw new Error(`trial_core upsert: ${coreErr.message}`);
  console.log(`  ${coreRows.length} rows upserted.`);

  // ── trial_site ──
  console.log("Inserting trial_site...");
  const siteRows = studies.flatMap((s) => {
    const nctId = s.protocolSection.identificationModule?.nctId;
    if (!nctId) return [];
    const locs = s.protocolSection.contactsLocationsModule?.locations ?? [];
    return locs.map((loc) => ({
      nct_id: nctId,
      facility_name: loc.facility ?? null,
      city: loc.city ?? null,
      state: loc.state ?? null,
      country: loc.country ?? null,
      zip: loc.zip ?? null,
      is_recruiting: String(loc.status ?? "").toLowerCase().includes("recruit"),
    }));
  });
  // Clear existing sites for these NCTs so re-running the seed is idempotent.
  const nctIds = studies
    .map((s) => s.protocolSection.identificationModule?.nctId)
    .filter((x): x is string => !!x);
  await supabase.from("trial_site").delete().in("nct_id", nctIds);
  if (siteRows.length > 0) {
    const { error: siteErr } = await supabase.from("trial_site").insert(siteRows);
    if (siteErr) throw new Error(`trial_site insert: ${siteErr.message}`);
  }
  console.log(`  ${siteRows.length} rows inserted (across ${nctIds.length} trials).`);

  // ── trial_eligibility_raw ──
  console.log("Upserting trial_eligibility_raw...");
  const eligRows = studies
    .map((s) => {
      const nctId = s.protocolSection.identificationModule?.nctId;
      const e = s.protocolSection.eligibilityModule;
      if (!nctId || !e) return null;
      return {
        nct_id: nctId,
        raw_criteria_text: e.eligibilityCriteria ?? null,
        min_age: e.minimumAge ?? null,
        max_age: e.maximumAge ?? null,
        sex: normalizeSex(e.sex),
        accepts_healthy_volunteers: parseHealthyVolunteers(e.healthyVolunteers),
      };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  const { error: eligErr } = await supabase
    .from("trial_eligibility_raw")
    .upsert(eligRows, { onConflict: "nct_id" });
  if (eligErr) throw new Error(`trial_eligibility_raw upsert: ${eligErr.message}`);
  console.log(`  ${eligRows.length} rows upserted.`);

  // ── trial_eligibility_structured (CTML) ──
  // Skip trials that already have a non-failed parse so re-runs after a
  // credit refill (or any other transient issue) don't repay for them.
  const { data: alreadyParsed } = await supabase
    .from("trial_eligibility_structured")
    .select("nct_id, parse_confidence");
  const skipNcts = new Set(
    (alreadyParsed ?? [])
      .filter((r) => r.parse_confidence && r.parse_confidence !== "failed")
      .map((r) => r.nct_id)
  );

  console.log(
    `\nParsing eligibility into CTML (Anthropic — ~500ms/trial).` +
      (skipNcts.size > 0 ? ` Skipping ${skipNcts.size} already-parsed trials.` : "")
  );
  let parsed = 0;
  let failed = 0;
  let skipped = 0;
  for (const row of eligRows) {
    if (skipNcts.has(row.nct_id)) {
      skipped++;
      continue;
    }
    if (!row.raw_criteria_text) {
      failed++;
      continue;
    }
    try {
      const ctml = await parseEligibility({
        nct_id: row.nct_id,
        raw_criteria_text: row.raw_criteria_text,
        min_age: row.min_age,
        max_age: row.max_age,
        sex: row.sex,
        accepts_healthy_volunteers: row.accepts_healthy_volunteers,
      });
      const { error: structErr } = await supabase
        .from("trial_eligibility_structured")
        .upsert({
          nct_id: ctml.nct_id,
          ctml_json: ctml,
          parser_version: ctml.parser_version,
          parse_confidence: ctml.parse_confidence,
          parsed_at: ctml.parsed_at,
        });
      if (structErr) {
        console.error(`  ✗ ${row.nct_id}: ${structErr.message}`);
        failed++;
      } else {
        parsed++;
        process.stdout.write(`  ✓ ${row.nct_id} [${ctml.parse_confidence}]\n`);
      }
    } catch (err) {
      console.error(`  ✗ ${row.nct_id}:`, (err as Error).message);
      failed++;
    }
    await new Promise((r) => setTimeout(r, PARSE_RATE_LIMIT_MS));
  }

  console.log("\n────────────────────────────");
  console.log(`Trials loaded   : ${coreRows.length}`);
  console.log(`Sites loaded    : ${siteRows.length}`);
  console.log(`CTML parsed     : ${parsed}`);
  console.log(`CTML skipped    : ${skipped}`);
  console.log(`CTML failed     : ${failed}`);
  if (failed > 0) {
    console.log(
      "\n⚠ Some parses failed. If it's a credit/billing issue at https://console.anthropic.com/settings/billing,"
    );
    console.log(
      "  resolve it and re-run `npm run seed:demo` — already-parsed trials will be skipped automatically."
    );
  }
  console.log("\n✓ Seed-demo complete. Try `npm run dev` and search for a seeded condition.");
}

main().catch((err) => {
  console.error("\nSeed failed:", err.message);
  process.exit(1);
});
