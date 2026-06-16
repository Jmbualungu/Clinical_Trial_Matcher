/**
 * Phase 4 — Diagnostic measurement (adapted to the existing curated tables).
 *
 * Measures the v0.2 thesis on the real corpus: raw→canonical dedup compression,
 * parser coverage, criterion-type distribution. Reads the app's public.trials +
 * trial_criteria_cache + canonical_criteria. Writes a row to diagnostic_snapshot
 * and prints a summary.
 *
 * Run:  npx tsx scripts/diagnostic-measure.ts [--sample=200000]
 * Env:  NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const args = process.argv.slice(2);
const sampleArg = args.find((a) => a.startsWith("--sample="));
const SAMPLE_CAP = sampleArg ? parseInt(sampleArg.split("=")[1]) : 200_000;
const SCAN_PAGE = 10_000;

function getSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || key === "REPLACE_ME") {
    console.error("Missing Supabase env. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.");
    process.exit(1);
  }
  return createClient(url, key);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Supabase query-builder transform; its concrete generic type is internal/unstable to name here
async function countRows(supabase: SupabaseClient, table: string, filter?: (q: any) => any): Promise<number> {
  let q = supabase.from(table).select("*", { count: "exact", head: true });
  if (filter) q = filter(q);
  const { count, error } = await q;
  if (error) throw new Error(`count ${table}: ${error.message}`);
  return count ?? 0;
}

async function main() {
  const supabase = getSupabase();
  console.log("Diagnostic measurement...\n");

  // ── Totals (server-side counts) ──
  const totalTrials = await countRows(supabase, "trials");
  const trialsWithElig = await countRows(supabase, "trials", (q) => q.not("eligibility_criteria", "is", null));
  const trialsWithExclusion = await countRows(supabase, "trials", (q) => q.not("exclusion_criteria", "is", null));
  const rawCriteria = await countRows(supabase, "trial_criteria_cache");
  const canonicalCriteria = await countRows(supabase, "canonical_criteria");
  const routedCriteria = await countRows(supabase, "trial_criteria_cache", (q) => q.eq("requires_llm_review", true));

  const compression = canonicalCriteria > 0 ? parseFloat((routedCriteria / canonicalCriteria).toFixed(2)) : 0;

  // ── Type / parser distribution (bounded scan) ──
  console.log(`Scanning up to ${SAMPLE_CAP.toLocaleString()} criteria rows for distribution...`);
  const byType: Record<string, number> = {};
  const parserCount: Record<string, number> = {};
  const parserConf: Record<string, number[]> = {};
  let scanned = 0;
  let afterId = 0;
  while (scanned < SAMPLE_CAP) {
    const pageSize = Math.min(SCAN_PAGE, SAMPLE_CAP - scanned);
    const { data, error } = await supabase
      .from("trial_criteria_cache")
      .select("id, criterion_type, parser, confidence")
      .gt("id", afterId)
      .order("id", { ascending: true })
      .limit(pageSize);
    if (error) throw new Error(`scan: ${error.message}`);
    if (!data || data.length === 0) break;
    for (const r of data) {
      const t = (r.criterion_type as string) ?? "unknown";
      byType[t] = (byType[t] ?? 0) + 1;
      const p = (r.parser as string) ?? "unknown";
      parserCount[p] = (parserCount[p] ?? 0) + 1;
      (parserConf[p] ??= []).push((r.confidence as number) ?? 0.5);
    }
    scanned += data.length;
    afterId = data[data.length - 1].id as number;
    if (data.length < pageSize) break;
  }
  const sampled = scanned < rawCriteria;

  const avgConfByParser: Record<string, number> = {};
  for (const [p, cs] of Object.entries(parserConf)) {
    avgConfByParser[p] = parseFloat((cs.reduce((a, b) => a + b, 0) / cs.length).toFixed(2));
  }
  const parserPct: Record<string, number> = {};
  for (const [p, c] of Object.entries(parserCount)) {
    parserPct[p] = parseFloat(((c / (scanned || 1)) * 100).toFixed(1));
  }

  // ── Persist snapshot ──
  await supabase.from("diagnostic_snapshot").insert({
    total_trials: totalTrials,
    trials_with_inclusion: trialsWithElig,
    trials_with_exclusion: trialsWithExclusion,
    total_raw_criteria: rawCriteria,
    total_canonical_criteria: canonicalCriteria,
    dedup_compression_ratio: compression,
    criteria_by_type: byType,
    avg_confidence_by_parser: avgConfByParser,
    parser_coverage_pct: parserPct,
  });

  // ── Print summary ──
  const pct = (n: number, d: number) => (d ? ((n / d) * 100).toFixed(1) : "0.0") + "%";
  console.log("\n===== DIAGNOSTIC SUMMARY =====");
  console.log(`Trials:                 ${totalTrials.toLocaleString()}`);
  console.log(`  with eligibility text: ${pct(trialsWithElig, totalTrials)}`);
  console.log(`  with exclusion marker: ${pct(trialsWithExclusion, totalTrials)}`);
  console.log(`Raw criteria:           ${rawCriteria.toLocaleString()}`);
  console.log(`  routed to LLM:        ${routedCriteria.toLocaleString()} (${pct(routedCriteria, rawCriteria)})`);
  console.log(`Canonical criteria:     ${canonicalCriteria.toLocaleString()}`);
  console.log(`Dedup compression:      ${compression}:1  (routed ÷ canonical)`);
  console.log(`Criteria classified deterministically: ${pct(rawCriteria - routedCriteria, rawCriteria)}`);
  console.log(`\nType distribution${sampled ? ` (sample of ${scanned.toLocaleString()})` : ""}:`);
  Object.entries(byType).sort((a, b) => b[1] - a[1]).forEach(([t, c]) => console.log(`  ${t}: ${c.toLocaleString()} (${pct(c, scanned)})`));
  console.log(`\nParser coverage${sampled ? " (sample)" : ""}:`);
  Object.entries(parserPct).sort((a, b) => b[1] - a[1]).forEach(([p, v]) => console.log(`  ${p}: ${v}% (avg conf ${avgConfByParser[p]})`));
  if (sampled) console.log(`\nNote: distribution is a ${scanned.toLocaleString()}-row sample (raise --sample to scan more). Totals + compression are exact.`);
  console.log("\nSnapshot saved to diagnostic_snapshot.");
}

main().catch((err) => {
  console.error("Diagnostic failed:", err.message);
  process.exit(1);
});
