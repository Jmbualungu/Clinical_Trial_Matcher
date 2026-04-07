/**
 * Phase 5 — Full pipeline evaluation.
 * Runs retrieve → reason end-to-end on known test cases and scores outputs
 * for match quality and explanation clarity.
 *
 * Run: npx tsx scripts/eval/test-full-pipeline.ts
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { createClient } from "@supabase/supabase-js";
import { retrieveCandidates } from "@/lib/matching/retrieval";
import { reasonCandidate } from "@/lib/matching/reasoning";
import { parseEligibility } from "@/lib/parsers/eligibility-parser";
import type { TrialMatchResult } from "@/lib/schema/ctml";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface PipelineTestCase {
  label: string;
  profile: {
    user_id: string;
    conditions: string[];
    age?: number;
    sex?: string;
    medications?: string[];
  };
  retrieval_input: Parameters<typeof retrieveCandidates>[1];
  expect: {
    min_possible_matches: number;   // At least N results should be possible_match
    no_hard_exclusion_in_top: number; // Top N results should not all be hard-excluded
    summaries_not_empty: boolean;
  };
}

const TEST_CASES: PipelineTestCase[] = [
  {
    label: "T2D patient — should find diabetes trials",
    profile: {
      user_id: "eval",
      conditions: ["type 2 diabetes"],
      age: 52,
      sex: "male",
      medications: ["metformin"],
    },
    retrieval_input: { condition: "type 2 diabetes", age: 52, sex: "male", max_results: 5 },
    expect: { min_possible_matches: 1, no_hard_exclusion_in_top: 3, summaries_not_empty: true },
  },
  {
    label: "Parkinson's patient — neurological trials",
    profile: {
      user_id: "eval",
      conditions: ["Parkinson's disease"],
      age: 68,
      sex: "male",
    },
    retrieval_input: { condition: "parkinson's disease", age: 68, sex: "male", max_results: 5 },
    expect: { min_possible_matches: 1, no_hard_exclusion_in_top: 3, summaries_not_empty: true },
  },
];

function checkReadingLevel(text: string): { ok: boolean; issues: string[] } {
  const issues: string[] = [];
  const jargon = ["nct", "eligibility criteria", "contraindicated", "protocol deviation", "randomized controlled"];
  for (const term of jargon) {
    if (text.toLowerCase().includes(term)) issues.push(`Contains jargon: "${term}"`);
  }
  const sentences = text.split(/[.!?]+/).filter(Boolean);
  const avgWords = sentences.reduce((s, sen) => s + sen.split(" ").length, 0) / (sentences.length || 1);
  if (avgWords > 25) issues.push(`Avg sentence length ${avgWords.toFixed(0)} words (target ≤25)`);
  return { ok: issues.length === 0, issues };
}

async function runFullPipeline(tc: PipelineTestCase): Promise<{
  passed: boolean;
  results: TrialMatchResult[];
  issues: string[];
}> {
  const issues: string[] = [];

  // Stage 1 — retrieval
  const retrieval = await retrieveCandidates(supabase, tc.retrieval_input);
  if (retrieval.candidates.length === 0) {
    return { passed: false, results: [], issues: ["Retrieval returned 0 candidates"] };
  }

  // Stage 2 — reason top 3 only for speed
  const results: TrialMatchResult[] = [];
  for (const candidate of retrieval.candidates.slice(0, 3)) {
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

    const result = await reasonCandidate(candidate, ctml, tc.profile);
    results.push({ ...result, user_id: "eval", created_at: new Date().toISOString() });
  }

  // Evaluate expectations
  const possibleMatches = results.filter((r) => r.match_status === "possible_match").length;
  if (possibleMatches < tc.expect.min_possible_matches) {
    issues.push(`Expected ≥${tc.expect.min_possible_matches} possible matches, got ${possibleMatches}`);
  }

  if (tc.expect.summaries_not_empty) {
    const emptySummaries = results.filter((r) => !r.patient_summary || r.patient_summary.length < 20);
    if (emptySummaries.length > 0) {
      issues.push(`${emptySummaries.length} results have empty/short patient summaries`);
    }
  }

  // Reading level check on summaries
  for (const r of results) {
    if (!r.patient_summary) continue;
    const check = checkReadingLevel(r.patient_summary);
    if (!check.ok) issues.push(...check.issues.map((i) => `[${r.nct_id}] ${i}`));
  }

  const topNAllExcluded = results
    .slice(0, tc.expect.no_hard_exclusion_in_top)
    .every((r) => r.match_status === "likely_excluded");
  if (topNAllExcluded) {
    issues.push(`Top ${tc.expect.no_hard_exclusion_in_top} results are all likely_excluded`);
  }

  return { passed: issues.length === 0, results, issues };
}

async function main() {
  console.log("ClinicalMatchMate — Full Pipeline Evaluation\n");
  let totalPassed = 0;
  let totalFailed = 0;

  for (const tc of TEST_CASES) {
    console.log(`Test: ${tc.label}`);
    try {
      const { passed, results, issues } = await runFullPipeline(tc);

      if (passed) {
        console.log(`  ✓ PASS`);
        totalPassed++;
      } else {
        console.log(`  ✗ FAIL`);
        issues.forEach((i) => console.log(`    - ${i}`));
        totalFailed++;
      }

      console.log(`  Results (${results.length}):`);
      for (const r of results) {
        console.log(`    [${r.match_status}] ${r.nct_id} R:${r.retrieval_score.toFixed(2)} L:${r.reasoning_score.toFixed(2)}`);
        if (r.patient_summary) {
          console.log(`    Summary: "${r.patient_summary.slice(0, 120)}…"`);
        }
      }
    } catch (err) {
      console.log(`  ✗ ERROR: ${(err as Error).message}`);
      totalFailed++;
    }
    console.log();
  }

  console.log("────────────────────────────");
  console.log(`Passed: ${totalPassed}  Failed: ${totalFailed}`);
  if (totalFailed > 0) process.exit(1);
}

main();
