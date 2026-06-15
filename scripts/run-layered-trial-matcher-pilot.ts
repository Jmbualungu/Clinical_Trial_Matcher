/**
 * Layered Trial Matcher v0.2 — measurement pilot (spec §11, §12 task 11).
 *
 * Loads the seeded trial subset, runs the layered deterministic → dedup →
 * (optionally) batched-LLM pipeline for every sample patient profile, and writes
 * the spec §10.1 metrics to evals/reports/layered-pilot.{json,md}.
 *
 * Run (offline, no LLM):   npx tsx scripts/run-layered-trial-matcher-pilot.ts
 * Run (live batched LLM):  npx tsx scripts/run-layered-trial-matcher-pilot.ts --llm
 * Optional:                --limit=141
 *
 * Env: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY [, ANTHROPIC_API_KEY for --llm]
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { writeFileSync, readFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";
import {
  normalizeAppTrial,
  normalizePatientProfile,
  patientFactsFromIntake,
  type AppTrialRow,
  type IntakeRow,
  type PatientFormInput,
} from "@/lib/matching/layered/normalize";
import type { PatientFacts } from "@/lib/matching/layered/types";
import { runLayeredPilot, type TrialInput, type PilotStats } from "@/lib/matching/layered/pilot";
import { isCandidate } from "@/lib/matching/layered/candidates";
import patientsFixture from "../evals/fixtures/layered-patients.json";
import validationFixture from "../evals/fixtures/layered-validation.json";

interface ValidationEntry {
  profile_id: string;
  nct_id: string;
  human_label: "should_keep" | "should_exclude";
}

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || key === "REPLACE_ME") {
    console.error(
      "Missing Supabase env. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local. " +
        "The pilot reads the app's public.trials (populated by the app's trial-sync)."
    );
    process.exit(1);
  }
  return createClient(url, key);
}

const APP_TRIAL_COLUMNS =
  "nct_id, title, brief_title, status, condition, phase, age_min, age_max, gender, " +
  "inclusion_criteria, exclusion_criteria, eligibility_criteria, criteria_text, " +
  "location_city, location_state, location_country, location_lat, location_lng";

async function loadTrials(limit: number): Promise<TrialInput[]> {
  const supabase = getSupabase();
  const { data: trials, error } = await supabase
    .from("trials")
    .select(APP_TRIAL_COLUMNS)
    .not("nct_id", "is", null)
    .limit(limit);
  if (error) throw new Error(`trials: ${error.message}`);
  if (!trials || trials.length === 0) return [];

  // The app's trials have no separate CTML parse; extraction uses the no-CTML path.
  return trials.map((row) => ({ trial: normalizeAppTrial(row as unknown as AppTrialRow), ctml: null }));
}

/** Demo mode: load real trials from the fixture (no DB / no secrets). */
function loadDemoTrials(): TrialInput[] {
  const path = resolve(process.cwd(), "evals/fixtures/demo-trials.json");
  let raw: string;
  try {
    raw = readFileSync(path, "utf8");
  } catch {
    console.error("Missing evals/fixtures/demo-trials.json — run `npm run demo:fetch` first.");
    process.exit(1);
  }
  const parsed = JSON.parse(raw) as { trials: AppTrialRow[] };
  return parsed.trials.map((row) => ({ trial: normalizeAppTrial(row), ctml: null }));
}

function pct(n: number): string {
  return `${(n * 100).toFixed(1)}%`;
}

interface ProfileReport {
  profile_id: string;
  label: string;
  duration_ms: number;
  stats: PilotStats;
  top_matches: { nct_id: string; title: string; status: string; rank_score: number }[];
  excluded_with_reasons: { nct_id: string; reasons: string[] }[];
}

/** Build the patient profiles to run: fixtures by default, or one real intake row. */
async function loadProfiles(
  fromIntakeId: string | null
): Promise<{ profile_id: string; label: string; facts: PatientFacts }[]> {
  if (fromIntakeId) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("intake_responses")
      .select("age, biological_sex, pregnancy_status, condition, severity, biomarkers, prior_treatments_list, zip_code, travel_radius_miles, key_exclusions, remote_preference")
      .eq("id", fromIntakeId)
      .single();
    if (error || !data) throw new Error(`intake_responses ${fromIntakeId}: ${error?.message ?? "not found"}`);
    return [{ profile_id: fromIntakeId, label: `intake:${fromIntakeId.slice(0, 8)}`, facts: patientFactsFromIntake(data as IntakeRow) }];
  }
  const fixtures = (patientsFixture as unknown as {
    profiles: (PatientFormInput & { profile_id: string; label: string })[];
  }).profiles;
  return fixtures.map((p) => ({ profile_id: p.profile_id, label: p.label, facts: normalizePatientProfile(p) }));
}

async function main() {
  const args = process.argv.slice(2);
  const llm = args.includes("--llm") || process.env.LAYERED_LLM_LIVE === "1";
  const limitArg = args.find((a) => a.startsWith("--limit="));
  const limit = limitArg ? parseInt(limitArg.split("=")[1]) : 200;
  const intakeArg = args.find((a) => a.startsWith("--from-intake="));
  const fromIntakeId = intakeArg ? intakeArg.split("=")[1] : null;
  const demo = args.includes("--demo");
  const topArg = args.find((a) => a.startsWith("--llm-top="));
  const llmTopK = topArg ? parseInt(topArg.split("=")[1]) : 5; // judge only top-K with the LLM
  const model = args.includes("--haiku") ? "claude-haiku-4-5" : undefined;

  console.log(
    `Layered pilot — ${demo ? "DEMO fixture" : `loading up to ${limit} trials from public.trials`} (LLM ${llm ? "LIVE" : "OFF"})...`
  );
  const trials = demo ? loadDemoTrials() : await loadTrials(limit);
  console.log(`Loaded ${trials.length} trials${demo ? " from demo fixture" : " from public.trials"}.`);
  if (trials.length === 0) {
    console.error(
      demo
        ? "Demo fixture is empty — run `npm run demo:fetch`."
        : "No trials in public.trials yet — the app's trial-sync populates it. Nothing to match against."
    );
    process.exit(1);
  }

  const profiles = await loadProfiles(fromIntakeId);
  const validation = (validationFixture as unknown as { entries: ValidationEntry[] }).entries ?? [];

  const reports: ProfileReport[] = [];
  const breakdownMd: string[] = ["# Matcher Breakdown — mock patients", "", `Corpus: **${trials.length}** trials · Live LLM: **${llm ? "yes" : "no"}**`, ""];

  for (const profile of profiles) {
    const facts = profile.facts;
    // Retrieval pre-filter: narrow to candidate trials for THIS patient before
    // the deterministic layer (spec §3 "retrieve broad candidate trials").
    const cand = trials.filter((t) => isCandidate(t.trial, facts));
    // Phase timing: deterministic+dedup pass, then (optionally) the LLM pass.
    const dStart = Date.now();
    const outDet = await runLayeredPilot(cand, facts, { llm: false });
    const detMs = Date.now() - dStart;
    let out = outDet;
    let totalMs = detMs;
    if (llm) {
      const lStart = Date.now();
      out = await runLayeredPilot(cand, facts, { llm: true, llmTopK, model });
      totalMs = Date.now() - lStart;
    }
    const candidateNote = `${cand.length}/${trials.length} candidates`;
    const llmMs = Math.max(0, totalMs - detMs);
    const s = out.stats;
    const likely = out.results.filter((r) => r.trial_level_result === "likely_potential_match").length;

    reports.push({
      profile_id: profile.profile_id,
      label: profile.label,
      duration_ms: totalMs,
      stats: s,
      top_matches: out.results.slice(0, 5).map((r) => ({
        nct_id: r.nct_id,
        title: r.title,
        status: r.trial_level_result,
        rank_score: Number(r.rank_score.toFixed(3)),
      })),
      excluded_with_reasons: out.removed.slice(0, 10),
    });

    // ---- Console ----
    console.log(`\n▶ ${profile.label}`);
    console.log(`  retrieval : ${candidateNote}`);
    console.log(`  corpus : ${s.trials_retained}/${s.total_trials} kept · ${s.total_trials - s.trials_retained} excluded · ${likely} likely / ${s.trials_retained - likely} possible`);
    console.log(`  speed  : deterministic ${detMs}ms${llm ? ` + LLM ${llmMs}ms = ${totalMs}ms` : ""} · ${s.llm_batches} LLM batch(es)`);
    for (const r of out.results.slice(0, 5)) {
      const dist = r.distance_miles != null ? ` · ${r.distance_miles}mi` : "";
      console.log(`    ${r.score_100.toString().padStart(3)} [${r.tier}] conf ${r.confidence.toFixed(2)} · rel ${r.condition_relevance.toFixed(2)}${dist} · ${r.nct_id} — ${(r.title ?? "").slice(0, 50)}`);
    }
    if (out.removed.length) console.log(`    ✗ e.g. ${out.removed[0].nct_id}: ${out.removed[0].reasons[0] ?? ""}`);

    // ---- Breakdown markdown ----
    breakdownMd.push(`## ${profile.label}`, "");
    breakdownMd.push(`- Kept **${s.trials_retained}/${s.total_trials}** (${likely} likely, ${s.trials_retained - likely} possible); **${s.total_trials - s.trials_retained}** excluded`);
    breakdownMd.push(`- Speed: deterministic **${detMs}ms**${llm ? ` · LLM **${llmMs}ms** · total **${totalMs}ms**` : ""} · ${s.llm_batches} batch(es)`);
    breakdownMd.push(`- Criteria: ${pct(s.pct_criteria_without_llm)} resolved without LLM · ${s.criteria_routed_to_llm_before_dedup} routed → ${s.canonical_criteria_after_dedup} canonical`, "");
    breakdownMd.push(`| Rank | Score | Tier | Conf | Relev | Dist | NCT | Title |`, `|---|---|---|---|---|---|---|---|`);
    out.results.slice(0, 5).forEach((r, i) => {
      breakdownMd.push(`| ${i + 1} | ${r.score_100} | ${r.tier} | ${r.confidence.toFixed(2)} | ${r.condition_relevance.toFixed(2)} | ${r.distance_miles != null ? r.distance_miles + "mi" : "—"} | ${r.nct_id} | ${(r.title ?? "").replace(/\|/g, "/").slice(0, 60)} |`);
    });
    breakdownMd.push("");
    for (const r of out.results.slice(0, 3)) {
      breakdownMd.push(`### ${r.nct_id} — ${(r.title ?? "").slice(0, 80)}`);
      breakdownMd.push(`**${r.tier_label}** (score ${r.score_100}) · _${r.user_facing_summary}_`, "");
      if (r.explanation.why_fit.length) breakdownMd.push(`**Why it may fit:**`, ...r.explanation.why_fit.map((t) => `  - ✓ ${t}`));
      if (r.explanation.missing_info.length) breakdownMd.push(`**What's missing:**`, ...r.explanation.missing_info.map((t) => `  - ? ${t}`));
      if (r.explanation.may_exclude.length) breakdownMd.push(`**What may exclude you:**`, ...r.explanation.may_exclude.map((t) => `  - ✗ ${t}`));
      if (r.explanation.what_to_ask.length) breakdownMd.push(`**What to ask your care team:**`, ...r.explanation.what_to_ask.map((t) => `  - ${t}`));
      breakdownMd.push("");
      const met = r.matched_criteria.slice(0, 4).map((c) => `  - ✓ [${c.confidence_band ?? "?"}] ${(c.reason ?? c.criterion_id).slice(0, 80)}${c.patient_fact ? ` (you: ${c.patient_fact})` : ""}`);
      if (met.length) breakdownMd.push(`<details><summary>criteria detail</summary>`, "", `**Met / matched:**`, ...met);
      const open = r.open_criteria.slice(0, 4).map((c) => `  - ? [${c.status}] ${c.source_text.slice(0, 80)}`);
      if (open.length) breakdownMd.push(`**Open / to confirm:**`, ...open, "", `</details>`);
      breakdownMd.push("");
    }
    if (out.removed.length) {
      breakdownMd.push(`**Excluded (examples):**`);
      for (const ex of out.removed.slice(0, 4)) breakdownMd.push(`  - ${ex.nct_id} — ${ex.reasons[0] ?? ""}`);
      breakdownMd.push("");
    }
  }

  writeFileSync(resolve(process.cwd(), "evals/reports/demo-breakdown.md"), breakdownMd.join("\n"));

  // ---- False hard-exclusion rate against any labeled validation rows ----
  let shouldKeepLabeled = 0;
  let falseExclusions = 0;
  const falseExcludeDetail: string[] = [];
  for (const entry of validation) {
    if (entry.human_label !== "should_keep") continue;
    shouldKeepLabeled++;
    const report = reports.find((r) => r.profile_id === entry.profile_id);
    if (report && report.stats.hard_excluded_nct_ids.includes(entry.nct_id)) {
      falseExclusions++;
      falseExcludeDetail.push(`${entry.profile_id} → ${entry.nct_id}`);
    }
  }
  const falseExclusionRate = shouldKeepLabeled > 0 ? falseExclusions / shouldKeepLabeled : null;

  // ---- Write JSON artifact ----
  const jsonOut = {
    generated_with_llm: llm,
    trial_count: trials.length,
    profiles: reports,
    validation: {
      should_keep_labeled: shouldKeepLabeled,
      false_exclusions: falseExclusions,
      false_exclusion_rate: falseExclusionRate,
      false_exclude_detail: falseExcludeDetail,
    },
  };
  writeFileSync(resolve(process.cwd(), "evals/reports/layered-pilot.json"), JSON.stringify(jsonOut, null, 2));

  // ---- Write markdown summary ----
  const md: string[] = [];
  md.push(`# Layered Trial Matcher v0.2 — Pilot Report`);
  md.push("");
  md.push(`- Trials loaded from public.trials: **${trials.length}**`);
  md.push(`- Live LLM: **${llm ? "yes" : "no (structural metrics only)"}**`);
  md.push(
    `- False hard-exclusion rate: **${
      falseExclusionRate === null ? `n/a — 0 labeled rows (see evals/fixtures/layered-validation.json)` : pct(falseExclusionRate)
    }**${falseExclusions > 0 ? ` ⚠️ ${falseExcludeDetail.join(", ")}` : ""}`
  );
  md.push("");
  md.push(`## Headline metrics (per patient profile)`);
  md.push("");
  md.push(
    `| Profile | Kept/Total | % removed | criteria w/o LLM | routed→LLM (pre-dedup) | canonical (post-dedup) | dedup compression | LLM batches | tokens/trial (layered vs full) | token cut |`
  );
  md.push(`|---|---|---|---|---|---|---|---|---|---|`);
  for (const r of reports) {
    const s = r.stats;
    md.push(
      `| ${r.label} | ${s.trials_retained}/${s.total_trials} | ${pct(s.pct_trials_removed)} | ${pct(
        s.pct_criteria_without_llm
      )} | ${s.criteria_routed_to_llm_before_dedup} | ${s.canonical_criteria_after_dedup} | ${pct(
        s.dedup_compression_ratio
      )} | ${s.llm_batches} | ${s.est_layered_tokens_per_trial} vs ${s.est_full_context_tokens_per_trial} | ${pct(
        s.est_token_reduction_pct
      )} |`
    );
  }
  md.push("");
  md.push(`> Token figures are estimates (chars/4) of LLM **input** load vs a full-context-per-trial baseline. Dedup-compression and LLM-batch count are the v0.2 proof points (spec §10.1).`);
  md.push("");
  for (const r of reports) {
    md.push(`## ${r.label} — top potential matches`);
    md.push("");
    if (r.top_matches.length === 0) {
      md.push(`_No survivors._`);
    } else {
      md.push(`| NCT | Status | Rank | Title |`);
      md.push(`|---|---|---|---|`);
      for (const m of r.top_matches) {
        md.push(`| ${m.nct_id} | ${m.status} | ${m.rank_score} | ${(m.title ?? "").slice(0, 60)} |`);
      }
    }
    md.push("");
  }
  writeFileSync(resolve(process.cwd(), "evals/reports/layered-pilot.md"), md.join("\n"));

  console.log(`\nReports written:`);
  console.log(`  evals/reports/demo-breakdown.md   ← full per-patient breakdown`);
  console.log(`  evals/reports/layered-pilot.json`);
  console.log(`  evals/reports/layered-pilot.md`);
  if (falseExclusionRate !== null) {
    console.log(`\nFalse hard-exclusion rate: ${pct(falseExclusionRate)} (${falseExclusions}/${shouldKeepLabeled} labeled).`);
  } else {
    console.log(`\nFalse hard-exclusion: no validation labels yet (see evals/fixtures/layered-validation.json).`);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
