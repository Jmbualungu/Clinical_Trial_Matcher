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

  // Fetch unprocessed raw records
  const { data: rawRecords, error } = await supabase
    .from("trial_eligibility_raw")
    .select("nct_id, raw_criteria_text, min_age, max_age, sex, accepts_healthy_volunteers")
    .not(
      "nct_id",
      "in",
      `(SELECT nct_id FROM trial_eligibility_structured)`
    )
    .limit(limit);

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

      const { error: insertError } = await supabase
        .from("trial_eligibility_structured")
        .upsert({
          nct_id: ctml.nct_id,
          ctml_json: ctml,
          parser_version: ctml.parser_version,
          parse_confidence: ctml.parse_confidence,
          parsed_at: ctml.parsed_at,
        });

      if (insertError) {
        console.error(`  ${row.nct_id} DB error:`, insertError.message);
        failed++;
      } else {
        console.log(`  ✓ ${row.nct_id} [${ctml.parse_confidence}]`);
        succeeded++;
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
