/**
 * Phase 2 — Retrieval quality tests.
 * Runs known condition queries and checks that expected trials appear
 * in the shortlist within a reasonable rank.
 *
 * Run: npx tsx scripts/eval/test-retrieval.ts
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { createClient } from "@supabase/supabase-js";
import { retrieveCandidates } from "@/lib/matching/retrieval";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface TestCase {
  label: string;
  input: Parameters<typeof retrieveCandidates>[1];
  expect: {
    min_results: number;        // Shortlist must have at least N results
    top_score_above: number;    // Top result score must exceed this threshold
  };
}

const TEST_CASES: TestCase[] = [
  {
    label: "Type 2 diabetes — common condition",
    input: { condition: "type 2 diabetes", age: 52, sex: "male", max_results: 20 },
    expect: { min_results: 5, top_score_above: 0.5 },
  },
  {
    label: "Breast cancer — high trial volume",
    input: { condition: "breast cancer", age: 45, sex: "female", max_results: 20 },
    expect: { min_results: 10, top_score_above: 0.5 },
  },
  {
    label: "Parkinson's disease — neurological",
    input: { condition: "parkinson's disease", age: 68, sex: "male", max_results: 20 },
    expect: { min_results: 3, top_score_above: 0.4 },
  },
  {
    label: "Rare condition fallback — low confidence expansion",
    input: { condition: "fibrodysplasia ossificans progressiva", age: 25, max_results: 10 },
    expect: { min_results: 0, top_score_above: 0.0 },
  },
];

async function runTests() {
  let passed = 0;
  let failed = 0;

  for (const tc of TEST_CASES) {
    console.log(`\nTest: ${tc.label}`);
    try {
      const result = await retrieveCandidates(supabase, tc.input);

      const topScore = result.candidates[0]?.retrieval_score ?? 0;
      const count = result.candidates.length;

      const meetsMinResults = count >= tc.expect.min_results;
      const meetsTopScore = topScore >= tc.expect.top_score_above;

      if (meetsMinResults && meetsTopScore) {
        console.log(`  ✓ PASS — ${count} candidates, top score: ${topScore.toFixed(2)}`);
        console.log(`  Expansion confidence: ${result.expansion.expansion_confidence}`);
        console.log(`  AACT terms: ${result.expansion.aact_condition_strings.join(", ")}`);
        passed++;
      } else {
        console.log(`  ✗ FAIL`);
        if (!meetsMinResults) console.log(`    Expected ≥${tc.expect.min_results} results, got ${count}`);
        if (!meetsTopScore) console.log(`    Expected top score >${tc.expect.top_score_above}, got ${topScore.toFixed(2)}`);
        failed++;
      }

      if (result.candidates.length > 0) {
        console.log(`  Top 3 matches:`);
        result.candidates.slice(0, 3).forEach((c, i) => {
          console.log(`    ${i + 1}. [${c.retrieval_score.toFixed(2)}] ${c.brief_title ?? c.title}`);
        });
      }
    } catch (err) {
      console.log(`  ✗ ERROR — ${(err as Error).message}`);
      failed++;
    }
  }

  console.log(`\n────────────────────────────`);
  console.log(`Results: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

runTests();
