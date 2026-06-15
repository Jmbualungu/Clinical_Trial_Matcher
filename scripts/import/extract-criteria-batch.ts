/**
 * Phase 2 — Deterministic criterion extraction (live app `public.trials`).
 *
 * Pages trials from the app's public.trials, runs the TESTED
 * `extractBinaryCriteria` (lib/matching/layered/extractors.ts) over the no-CTML
 * path, and bulk-upserts into trial_criteria_cache. Re-extracts a trial only
 * when its eligibility text changed (source_hash mismatch).
 *
 * Run:  npx tsx scripts/import/extract-criteria-batch.ts [--limit=1000]
 * Env:  NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { createHash } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { normalizeAppTrial, type AppTrialRow } from "@/lib/matching/layered/normalize";
import { extractBinaryCriteria } from "@/lib/matching/layered/extractors";
import { persistExtractedCriteria } from "@/lib/matching/layered/persistence";

const PAGE_SIZE = 1000;

const args = process.argv.slice(2);
const limitArg = args.find((a) => a.startsWith("--limit="));
const LIMIT = limitArg ? parseInt(limitArg.split("=")[1]) : Infinity;

function getSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || key === "REPLACE_ME") {
    console.error("Missing Supabase env. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.");
    process.exit(1);
  }
  return createClient(url, key);
}

function sourceHash(text: string): string {
  return createHash("sha256").update(text ?? "").digest("hex");
}

async function main() {
  const supabase = getSupabase();
  const startedAt = new Date();
  let afterNct = "";
  let processed = 0;
  let extracted = 0;
  let skipped = 0;

  console.log(`Extracting criteria from public.trials (limit=${LIMIT === Infinity ? "all" : LIMIT})...`);

  while (processed < LIMIT) {
    const pageSize = LIMIT === Infinity ? PAGE_SIZE : Math.min(PAGE_SIZE, LIMIT - processed);
    const { data: trials, error } = await supabase
      .from("trials")
      .select("nct_id, title, brief_title, status, condition, phase, age_min, age_max, gender, inclusion_criteria, exclusion_criteria, eligibility_criteria, criteria_text, location_city, location_state, location_country, location_lat, location_lng")
      .not("nct_id", "is", null)
      .gt("nct_id", afterNct)
      .order("nct_id", { ascending: true })
      .limit(pageSize);
    if (error) throw new Error(`trials page: ${error.message}`);
    if (!trials || trials.length === 0) break;

    const ids = trials.map((t) => t.nct_id as string);
    const { data: existing } = await supabase
      .from("trial_criteria_cache")
      .select("nct_id, source_hash")
      .in("nct_id", ids);
    const existingHash = new Map<string, string>((existing ?? []).map((e) => [e.nct_id, e.source_hash]));

    for (const row of trials) {
      const trial = normalizeAppTrial(row as unknown as AppTrialRow);
      const hash = sourceHash(trial.eligibility_text_raw);
      if (existingHash.get(trial.nct_id) === hash) {
        skipped++;
        continue; // eligibility unchanged since last extraction
      }
      const criteria = extractBinaryCriteria(trial, null); // app has no CTML table
      const n = await persistExtractedCriteria(supabase, trial.nct_id, hash, criteria);
      extracted += n;
    }

    processed += trials.length;
    afterNct = trials[trials.length - 1].nct_id as string;
    console.log(`  ${processed.toLocaleString()} trials processed (${extracted.toLocaleString()} criteria, ${skipped} unchanged)`);
    if (trials.length < pageSize) break;
  }

  const completedAt = new Date();
  await supabase.from("ingestion_log").insert({
    source: "aact",
    action: "extract",
    trial_count: processed,
    criteria_count: extracted,
    status: "success",
    started_at: startedAt.toISOString(),
    completed_at: completedAt.toISOString(),
    duration_seconds: Math.round((completedAt.getTime() - startedAt.getTime()) / 1000),
  });

  console.log(`\n✓ Extraction complete: ${processed.toLocaleString()} trials, ${extracted.toLocaleString()} criteria (${skipped} unchanged).`);
}

main().catch((err) => {
  console.error("Extraction failed:", err.message);
  process.exit(1);
});
