/**
 * Live matcher runner — runs the DB-backed verdict-cache matcher against the
 * live ClinicalMatchMate project and prints ranked tiers + cache-hit stats.
 *
 * Run: npx tsx scripts/run-live-match.ts [--from-intake=<id>] [--haiku] [--no-llm]
 * Env: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY [, ANTHROPIC_API_KEY]
 *
 * Needs rows in public.trials (the app's trial-sync populates it). On a second
 * run with the same patient, verdicts are read from canonical_criteria_verdict
 * (cache_hits > 0) → near-zero LLM cost.
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { runLiveMatch } from "@/lib/matching/layered/matcher";
import { normalizePatientProfile, patientFactsFromIntake, type IntakeRow } from "@/lib/matching/layered/normalize";
import type { PatientFacts } from "@/lib/matching/layered/types";

function getSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || key === "REPLACE_ME") {
    console.error("Missing Supabase env. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.");
    process.exit(1);
  }
  return createClient(url, key);
}

async function loadFacts(supabase: SupabaseClient, intakeId: string | null): Promise<PatientFacts> {
  if (intakeId) {
    const { data, error } = await supabase
      .from("intake_responses")
      .select("age, biological_sex, pregnancy_status, condition, severity, biomarkers, prior_treatments_list, medications, comorbidity_flags, other_conditions, zip_code, location_lat, location_lng, travel_radius_miles, key_exclusions, remote_preference")
      .eq("id", intakeId)
      .single();
    if (error || !data) throw new Error(`intake_responses ${intakeId}: ${error?.message ?? "not found"}`);
    return patientFactsFromIntake(data as IntakeRow);
  }
  // Default demo patient when no intake id is given.
  return normalizePatientProfile({
    age: 58, sex: "female", conditions: ["type 2 diabetes"],
    labs: { ANC: 1800, HbA1c: 7.2 }, location: { lat: 41.878, lng: -87.629 }, travel_radius_miles: 100,
  });
}

async function main() {
  const args = process.argv.slice(2);
  const intakeArg = args.find((a) => a.startsWith("--from-intake="));
  const intakeId = intakeArg ? intakeArg.split("=")[1] : null;
  const llm = !args.includes("--no-llm");
  const model = args.includes("--haiku") ? "claude-haiku-4-5" : undefined;

  const supabase = getSupabase();
  const facts = await loadFacts(supabase, intakeId);

  console.log(`Live match (LLM ${llm ? (model ?? "sonnet") : "off"})...`);
  const start = Date.now();
  const out = await runLiveMatch(supabase, facts, { llm, model });
  const ms = Date.now() - start;
  const s = out.stats;

  if (s.candidates === 0) {
    console.log("No candidate trials in public.trials yet — the app's trial-sync populates it.");
    return;
  }

  console.log(
    `\nCandidates ${s.candidates} → ${s.survivors} survivors (${s.excluded} excluded) · ` +
      `${s.canonical_criteria} canonical · cache ${s.cache_hits} hit / ${s.cache_misses} miss · ` +
      `${s.llm_batches} LLM batch(es) · ${ms}ms`
  );
  for (const r of out.results.slice(0, 10)) {
    const dist = r.distance_miles != null ? ` · ${r.distance_miles}mi` : "";
    console.log(`  ${r.score_100.toString().padStart(3)} [${r.tier}] ${r.nct_id} — ${(r.title ?? "").slice(0, 60)}${dist}`);
    if (r.explanation.may_exclude.length) console.log(`      may exclude: ${r.explanation.may_exclude[0]}`);
  }
  console.log(`\nTip: re-run the same patient → cache_hits rises, LLM batches drop toward 0.`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
