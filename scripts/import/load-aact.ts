/**
 * Phase 1 — AACT Import Script
 *
 * Connects to the AACT PostgreSQL database and copies the tables we need
 * into the Supabase staging schema, then populates the curated domain tables.
 *
 * Run: npx tsx scripts/import/load-aact.ts
 * Env: AACT_DATABASE_URL, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { createClient } from "@supabase/supabase-js";
import { Client } from "pg";

const BATCH_SIZE = 500;

const AACT_URL =
  process.env.AACT_DATABASE_URL ||
  "postgresql://jmbualungu@aact-db.ctti-clinicaltrials.org:5432/aact";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// ──────────────────────────────────────────────
// AACT queries — only the columns we need
// ──────────────────────────────────────────────

const STUDIES_QUERY = `
  SELECT
    s.nct_id,
    s.brief_title,
    s.official_title,
    s.overall_status,
    s.phase,
    s.source                AS sponsor,
    s.last_update_posted_date,
    bs.description          AS brief_summary
  FROM ctgov.studies s
  LEFT JOIN ctgov.brief_summaries bs ON bs.nct_id = s.nct_id
  WHERE s.overall_status = 'RECRUITING'
  ORDER BY s.nct_id
`;

const CONDITIONS_QUERY = `
  SELECT nct_id, name AS condition_name
  FROM ctgov.conditions
  WHERE nct_id = ANY($1)
`;

const SITES_QUERY = `
  SELECT
    nct_id,
    name        AS facility_name,
    city,
    state,
    country,
    zip,
    status
  FROM ctgov.facilities
  WHERE nct_id = ANY($1)
`;

const ELIGIBILITY_QUERY = `
  SELECT
    nct_id,
    criteria            AS raw_criteria_text,
    minimum_age         AS min_age,
    maximum_age         AS max_age,
    gender              AS sex,
    healthy_volunteers  AS accepts_healthy_volunteers
  FROM ctgov.eligibilities
  WHERE nct_id = ANY($1)
`;

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function chunk<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

function normalizeStatus(status: string): string {
  return status?.toUpperCase().replace(/\s+/g, "_") ?? "UNKNOWN";
}

function normalizeSex(gender: string): "ALL" | "MALE" | "FEMALE" {
  const g = gender?.toUpperCase();
  if (g === "MALE") return "MALE";
  if (g === "FEMALE") return "FEMALE";
  return "ALL";
}

function parseAgeYears(ageStr: string | null): number | null {
  if (!ageStr) return null;
  const match = ageStr.match(/(\d+)\s*(year|yr)/i);
  if (match) return parseInt(match[1]);
  const monthMatch = ageStr.match(/(\d+)\s*month/i);
  if (monthMatch) return Math.floor(parseInt(monthMatch[1]) / 12);
  return null;
}

// ──────────────────────────────────────────────
// Main import
// ──────────────────────────────────────────────

async function importAACT() {
  console.log("Connecting to AACT...");
  const aact = new Client({ connectionString: AACT_URL, ssl: { rejectUnauthorized: false } });
  await aact.connect();
  console.log("Connected to AACT.");

  // 1. Fetch recruiting studies
  console.log("Fetching recruiting studies...");
  const studiesResult = await aact.query(STUDIES_QUERY);
  const studies = studiesResult.rows;
  console.log(`Found ${studies.length.toLocaleString()} recruiting trials.`);

  const nctIds = studies.map((s) => s.nct_id);
  const nctChunks = chunk(nctIds, BATCH_SIZE);

  // 2. Fetch related data in batches
  console.log("Fetching conditions, sites, and eligibility...");
  const conditionMap = new Map<string, string[]>();
  const sitesMap = new Map<string, Record<string, unknown>[]>();
  const eligMap = new Map<string, Record<string, unknown>>();

  for (const batch of nctChunks) {
    const [condRes, siteRes, eligRes] = await Promise.all([
      aact.query(CONDITIONS_QUERY, [batch]),
      aact.query(SITES_QUERY, [batch]),
      aact.query(ELIGIBILITY_QUERY, [batch]),
    ]);

    for (const row of condRes.rows) {
      const existing = conditionMap.get(row.nct_id) ?? [];
      existing.push(row.condition_name);
      conditionMap.set(row.nct_id, existing);
    }
    for (const row of siteRes.rows) {
      const existing = sitesMap.get(row.nct_id) ?? [];
      existing.push(row);
      sitesMap.set(row.nct_id, existing);
    }
    for (const row of eligRes.rows) {
      eligMap.set(row.nct_id, row);
    }

    process.stdout.write(".");
  }
  console.log("\nData fetched.");

  await aact.end();
  console.log("AACT connection closed.");

  // 3. Upsert trial_core
  console.log("Upserting trial_core...");
  let coreInserted = 0;
  for (const batch of chunk(studies, BATCH_SIZE)) {
    const rows = batch.map((s) => ({
      nct_id: s.nct_id,
      title: s.official_title ?? s.brief_title,
      brief_title: s.brief_title,
      status: normalizeStatus(s.overall_status),
      phase: s.phase ?? null,
      sponsor: s.sponsor ?? null,
      brief_summary: s.brief_summary ?? null,
      condition_cluster: conditionMap.get(s.nct_id) ?? [],
      last_refresh_at: new Date().toISOString(),
    }));

    const { error } = await supabase
      .from("trial_core")
      .upsert(rows, { onConflict: "nct_id" });

    if (error) {
      console.error("trial_core upsert error:", error.message);
    } else {
      coreInserted += rows.length;
    }
  }
  console.log(`trial_core: ${coreInserted.toLocaleString()} rows upserted.`);

  // 4. Upsert trial_site
  console.log("Upserting trial_site...");
  let siteInserted = 0;
  const allSiteRows: object[] = [];
  for (const [nctId, siteList] of sitesMap.entries()) {
    for (const s of siteList) {
      allSiteRows.push({
        nct_id: nctId,
        facility_name: s.facility_name ?? null,
        city: s.city ?? null,
        state: s.state ?? null,
        country: s.country ?? null,
        zip: s.zip ?? null,
        is_recruiting: String(s.status ?? "").toLowerCase().includes("recruit"),
      });
    }
  }
  for (const batch of chunk(allSiteRows, BATCH_SIZE)) {
    const { error } = await supabase.from("trial_site").insert(batch);
    if (error) {
      console.error("trial_site insert error:", error.message);
    } else {
      siteInserted += batch.length;
    }
  }
  console.log(`trial_site: ${siteInserted.toLocaleString()} rows inserted.`);

  // 5. Upsert trial_eligibility_raw
  console.log("Upserting trial_eligibility_raw...");
  let eligInserted = 0;
  const eligRows2 = Array.from(eligMap.entries()).map(([nctId, e]) => ({
    nct_id: nctId,
    raw_criteria_text: e.raw_criteria_text ?? null,
    min_age: e.min_age ?? null,
    max_age: e.max_age ?? null,
    sex: normalizeSex(String(e.sex ?? "")),
    accepts_healthy_volunteers:
      typeof e.accepts_healthy_volunteers === "boolean"
        ? e.accepts_healthy_volunteers
        : String(e.accepts_healthy_volunteers ?? "").toLowerCase() === "yes",
  }));

  for (const batch of chunk(eligRows2, BATCH_SIZE)) {
    const { error } = await supabase
      .from("trial_eligibility_raw")
      .upsert(batch, { onConflict: "nct_id" });
    if (error) {
      console.error("trial_eligibility_raw upsert error:", error.message);
    } else {
      eligInserted += batch.length;
    }
  }
  console.log(
    `trial_eligibility_raw: ${eligInserted.toLocaleString()} rows upserted.`
  );

  console.log("\n✓ AACT import complete.");
  console.log(`  Trials imported : ${coreInserted.toLocaleString()}`);
  console.log(`  Sites imported  : ${siteInserted.toLocaleString()}`);
  console.log(`  Eligibility rows: ${eligInserted.toLocaleString()}`);
}

importAACT().catch((err) => {
  console.error("Import failed:", err.message);
  process.exit(1);
});
