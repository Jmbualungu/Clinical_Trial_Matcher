/**
 * ClinicalMatchMate Eval Runner
 * Runs the full two-stage pipeline against every gold case and saves raw outputs.
 *
 * Run: npx tsx evals/run_eval.ts
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { writeFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";
import { retrieveCandidates } from "@/lib/matching/retrieval";
import { reasonCandidate } from "@/lib/matching/reasoning";
import { parseEligibility } from "@/lib/parsers/eligibility-parser";
import type { TrialMatchResult } from "@/lib/schema/ctml";
import goldCases from "./gold_cases.json";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const REASON_LIMIT = 3; // Top N candidates to run LLM reasoning on per case
const RATE_LIMIT_MS = 200;

interface CaseRawResult {
  case_id: string;
  label: string;
  mode: string;
  case_type: string;
  retrieval: {
    candidate_count: number;
    top_score: number;
    candidates: Array<{ nct_id: string; score: number; brief_title: string | null }>;
    must_find_found: string[];
    must_find_missed: string[];
  };
  reasoning: Array<{
    nct_id: string;
    match_status: string;
    retrieval_score: number;
    reasoning_score: number;
    criteria_count: number;
    hard_exclusion_count: number;
    unknown_count: number;
    patient_summary: string;
    criteria_results: TrialMatchResult["criteria_results"];
  }>;
  error?: string;
  duration_ms: number;
}

async function runCase(gc: typeof goldCases[0]): Promise<CaseRawResult> {
  const start = Date.now();
  try {
    // Stage 1 — retrieval
    const retrieval = await retrieveCandidates(supabase, gc.retrieval_input as Parameters<typeof retrieveCandidates>[1]);

    const mustFindFound = gc.gold_retrieval.must_find_nct_ids.filter((id) =>
      retrieval.candidates.some((c) => c.nct_id === id)
    );
    const mustFindMissed = gc.gold_retrieval.must_find_nct_ids.filter(
      (id) => !retrieval.candidates.some((c) => c.nct_id === id)
    );

    // Stage 2 — reason top N
    const reasoningResults: CaseRawResult["reasoning"] = [];
    for (const candidate of retrieval.candidates.slice(0, REASON_LIMIT)) {
      const { data: raw } = await supabase
        .from("trial_eligibility_raw")
        .select("raw_criteria_text, min_age, max_age, sex, accepts_healthy_volunteers")
        .eq("nct_id", candidate.nct_id)
        .single();

      if (!raw) continue;

      const ctml = await parseEligibility({
        nct_id: candidate.nct_id,
        raw_criteria_text: raw.raw_criteria_text,
        min_age: raw.min_age,
        max_age: raw.max_age,
        sex: raw.sex,
        accepts_healthy_volunteers: raw.accepts_healthy_volunteers,
      });

      const result = await reasonCandidate(candidate, ctml, {
        user_id: "eval",
        conditions: gc.patient_profile.conditions,
        age: gc.patient_profile.age,
        sex: gc.patient_profile.sex,
        medications: gc.patient_profile.medications ?? [],
        additional_notes: gc.patient_profile.additional_notes ?? "",
      });

      reasoningResults.push({
        nct_id: result.nct_id,
        match_status: result.match_status,
        retrieval_score: result.retrieval_score,
        reasoning_score: result.reasoning_score,
        criteria_count: result.criteria_results.length,
        hard_exclusion_count: result.hard_exclusions.length,
        unknown_count: result.unknowns.length,
        patient_summary: result.patient_summary,
        criteria_results: result.criteria_results,
      });

      await new Promise((r) => setTimeout(r, RATE_LIMIT_MS));
    }

    return {
      case_id: gc.case_id,
      label: gc.label,
      mode: gc.mode,
      case_type: gc.case_type,
      retrieval: {
        candidate_count: retrieval.candidates.length,
        top_score: retrieval.candidates[0]?.retrieval_score ?? 0,
        candidates: retrieval.candidates.slice(0, 5).map((c) => ({
          nct_id: c.nct_id,
          score: c.retrieval_score,
          brief_title: c.brief_title,
        })),
        must_find_found: mustFindFound,
        must_find_missed: mustFindMissed,
      },
      reasoning: reasoningResults,
      duration_ms: Date.now() - start,
    };
  } catch (err) {
    return {
      case_id: gc.case_id,
      label: gc.label,
      mode: gc.mode,
      case_type: gc.case_type,
      retrieval: { candidate_count: 0, top_score: 0, candidates: [], must_find_found: [], must_find_missed: [] },
      reasoning: [],
      error: (err as Error).message,
      duration_ms: Date.now() - start,
    };
  }
}

async function main() {
  console.log(`Running eval on ${goldCases.length} gold cases...\n`);
  const results: CaseRawResult[] = [];

  for (const gc of goldCases) {
    process.stdout.write(`  [${gc.case_id}] ${gc.label}... `);
    const result = await runCase(gc as typeof goldCases[0]);
    results.push(result);
    if (result.error) {
      console.log(`ERROR: ${result.error}`);
    } else {
      console.log(`✓ ${result.retrieval.candidate_count} candidates, ${result.reasoning.length} reasoned (${result.duration_ms}ms)`);
    }
  }

  writeFileSync(
    resolve(process.cwd(), "evals/reports/results.raw.json"),
    JSON.stringify(results, null, 2)
  );
  console.log(`\nRaw results saved to evals/reports/results.raw.json`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
