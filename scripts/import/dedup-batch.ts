/**
 * Phase 3 — Exact-hash criterion dedup (scaled).
 *
 * Pages the LLM-routed residue from trial_criteria_cache (requires_llm_review),
 * collapses each page to the canonical set IN MEMORY via the tested
 * `buildCanonicalSet`, and writes canonical_criteria + canonical_criteria_map
 * with set-based upserts (see lib/matching/layered/persistence.ts).
 *
 * Run:  npx tsx scripts/import/dedup-batch.ts [--limit=100000]
 * Env:  NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { BinaryCriterion, CriterionType } from "@/lib/matching/layered/types";
import { persistCanonicalBatch } from "@/lib/matching/layered/persistence";

const PAGE_SIZE = 5000;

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

/** Reconstruct the minimal BinaryCriterion that buildCanonicalSet needs. */
function rowToCriterion(row: Record<string, unknown>): BinaryCriterion {
  return {
    criterion_id: row.criterion_id as string,
    type: row.criterion_type as CriterionType,
    operator: (row.operator as string) ?? "llm_review",
    value: (row.value as string) ?? null,
    source_text: row.source_text as string,
    inclusion_or_exclusion: row.inclusion_or_exclusion as "inclusion" | "exclusion",
    confidence: (row.confidence as number) ?? 0.5,
    parser: (row.parser as string) ?? "ctml",
    hard_filter_allowed: Boolean(row.hard_filter_allowed),
  };
}

async function main() {
  const supabase = getSupabase();
  const startedAt = new Date();
  let afterId = 0;
  let criteriaIn = 0;
  let distinctCanonical = 0;
  let mapEdges = 0;

  console.log(`Dedup (limit=${LIMIT === Infinity ? "all" : LIMIT})...`);

  while (criteriaIn < LIMIT) {
    const pageSize = LIMIT === Infinity ? PAGE_SIZE : Math.min(PAGE_SIZE, LIMIT - criteriaIn);
    const { data: rows, error } = await supabase
      .from("trial_criteria_cache")
      .select("id, nct_id, criterion_id, criterion_type, operator, value, source_text, inclusion_or_exclusion, confidence, parser, hard_filter_allowed")
      .eq("requires_llm_review", true)
      .gt("id", afterId)
      .order("id", { ascending: true })
      .limit(pageSize);
    if (error) throw new Error(`criteria page: ${error.message}`);
    if (!rows || rows.length === 0) break;

    const items = rows.map((r) => ({ nct_id: r.nct_id as string, criterion: rowToCriterion(r) }));
    const stats = await persistCanonicalBatch(supabase, items);
    criteriaIn += stats.criteria_in;
    distinctCanonical += stats.distinct_canonical;
    mapEdges += stats.map_edges;

    afterId = rows[rows.length - 1].id as number;
    console.log(`  ${criteriaIn.toLocaleString()} criteria → ${mapEdges.toLocaleString()} map edges`);
    if (rows.length < pageSize) break;
  }

  // Authoritative distinct-canonical count (dedup across pages).
  const { count: canonicalCount } = await supabase
    .from("canonical_criteria")
    .select("*", { count: "exact", head: true });

  const completedAt = new Date();
  await supabase.from("ingestion_log").insert({
    source: "aact",
    action: "dedup",
    criteria_count: criteriaIn,
    canonical_count: canonicalCount ?? distinctCanonical,
    status: "success",
    started_at: startedAt.toISOString(),
    completed_at: completedAt.toISOString(),
    duration_seconds: Math.round((completedAt.getTime() - startedAt.getTime()) / 1000),
  });

  const ratio = canonicalCount ? (criteriaIn / canonicalCount).toFixed(1) : "n/a";
  console.log(`\n✓ Dedup complete: ${criteriaIn.toLocaleString()} routed criteria → ${(canonicalCount ?? 0).toLocaleString()} canonical (${ratio}:1 compression).`);
}

main().catch((err) => {
  console.error("Dedup failed:", err.message);
  process.exit(1);
});
