/**
 * Batch eligibility parser — reads trial_eligibility_raw rows that haven't
 * been parsed yet and writes CTML JSON to trial_eligibility_structured.
 *
 * Run: npx tsx scripts/import/parse-eligibility-batch.ts [--limit 100]
 * Env: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { createClient } from "@supabase/supabase-js";
import { parseEligibility } from "@/lib/parsers/eligibility-parser";
import { upsertEligibilityStructured } from "@/lib/parsers/eligibility-cache";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const RATE_LIMIT_MS = 500; // ~2 req/sec to avoid API throttling
const DEFAULT_LIMIT = 100;

async function run() {
  const args = process.argv.slice(2);
  const limitArg = args.find((a) => a.startsWith("--limit="));
  const limit = limitArg ? parseInt(limitArg.split("=")[1]) : DEFAULT_LIMIT;

  console.log(`Parsing up to ${limit} eligibility records...`);

  // Determine which nct_ids are already parsed. PostgREST does not support a
  // subquery inside `in`, so fetch the parsed ids and exclude them explicitly.
  const { data: parsedRows, error: parsedErr } = await supabase
    .from("trial_eligibility_structured")
    .select("nct_id");
  if (parsedErr) {
    console.error("Failed to fetch parsed ids:", parsedErr.message);
    process.exit(1);
  }
  const parsedIds = (parsedRows ?? []).map((r) => r.nct_id);

  // Fetch unprocessed raw records
  let query = supabase
    .from("trial_eligibility_raw")
    .select("nct_id, raw_criteria_text, min_age, max_age, sex, accepts_healthy_volunteers")
    .limit(limit);
  if (parsedIds.length > 0) {
    query = query.not("nct_id", "in", `(${parsedIds.join(",")})`);
  }
  const { data: rawRecords, error } = await query;

  if (error) {
    console.error("Failed to fetch raw records:", error.message);
    process.exit(1);
  }

  if (!rawRecords || rawRecords.length === 0) {
    console.log("No unparsed records found.");
    return;
  }

  console.log(`Found ${rawRecords.length} records to parse.\n`);

  let succeeded = 0;
  let failed = 0;

  for (const row of rawRecords) {
    try {
      const ctml = await parseEligibility({
        nct_id: row.nct_id,
        raw_criteria_text: row.raw_criteria_text,
        min_age: row.min_age,
        max_age: row.max_age,
        sex: row.sex,
        accepts_healthy_volunteers: row.accepts_healthy_volunteers,
      });

      try {
        await upsertEligibilityStructured(supabase, ctml);
        console.log(`  ✓ ${row.nct_id} [${ctml.parse_confidence}]`);
        succeeded++;
      } catch (dbErr) {
        console.error(`  ${row.nct_id} DB error:`, (dbErr as Error).message);
        failed++;
      }
    } catch (err) {
      console.error(`  ✗ ${row.nct_id}:`, (err as Error).message);
      failed++;
    }

    await new Promise((r) => setTimeout(r, RATE_LIMIT_MS));
  }

  console.log(`\n────────────────────────────`);
  console.log(`Parsed : ${succeeded}`);
  console.log(`Failed : ${failed}`);
}

run().catch((err) => {
  console.error("Batch parser failed:", err.message);
  process.exit(1);
});
