/**
 * Layered matcher — Supabase persistence for the 500k data layer.
 *
 * Batch-oriented I/O that wraps the PURE, already-tested logic in
 * `lib/matching/layered/` (extractors + dedup). Hashing/normalization delegates
 * to `./dedup` so persisted canonical hashes match the in-memory pilot exactly.
 *
 * NOTE: this deliberately does NOT use a per-criterion SELECT-then-INSERT (the
 * pattern in the dropped package `dedup.ts`), which would issue millions of
 * round-trips at 1–4M criteria. Dedup is collapsed in-memory per page via
 * `buildCanonicalSet`, then written with set-based upserts.
 *
 * Server-only (service-role client). Never import into client components.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  CRITERIA_VERSION,
  type BinaryCriterion,
  type CanonicalVerdict,
} from "./types";
import { buildCanonicalSet } from "./dedup";

// PostgREST encodes `.in(col, values)` as a GET query string, so a large value
// list overruns the proxy URI limit (Cloudflare → 414). Chunk every `.in()`
// lookup. Upserts travel in the POST body (no URI limit) but are chunked too so
// a single request stays well under body/statement limits on large candidate sets.
const IN_CHUNK = 100;
const UPSERT_CHUNK = 500;

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// ── Pure mappers (unit-testable, no I/O) ──────────────────────────────

/** A criterion requires LLM review iff it is the deterministic residue. */
export function requiresLlmReview(c: BinaryCriterion): boolean {
  return c.operator === "llm_review";
}

/** Map a BinaryCriterion to a `trial_criteria_cache` row. */
export function criterionToCacheRow(
  nctId: string,
  sourceHash: string,
  c: BinaryCriterion
): Record<string, unknown> {
  return {
    nct_id: nctId,
    criteria_version: CRITERIA_VERSION,
    source_hash: sourceHash,
    criterion_id: c.criterion_id,
    criterion_type: c.type,
    inclusion_or_exclusion: c.inclusion_or_exclusion,
    operator: c.operator,
    value: c.value == null ? null : String(c.value),
    unit: null,
    source_text: c.source_text,
    confidence: c.confidence,
    parser: c.parser,
    hard_filter_allowed: c.hard_filter_allowed,
    requires_llm_review: requiresLlmReview(c),
    llm_review_reason: requiresLlmReview(c) ? `${c.type}_needs_review` : null,
  };
}

// ── Extraction persistence ────────────────────────────────────────────

/** Bulk-upsert one trial's extracted criteria into trial_criteria_cache. */
export async function persistExtractedCriteria(
  supabase: SupabaseClient,
  nctId: string,
  sourceHash: string,
  criteria: BinaryCriterion[]
): Promise<number> {
  if (criteria.length === 0) return 0;
  const rows = criteria.map((c) => criterionToCacheRow(nctId, sourceHash, c));
  const { error } = await supabase
    .from("trial_criteria_cache")
    .upsert(rows, { onConflict: "nct_id,criterion_id,criteria_version" });
  if (error) throw new Error(`trial_criteria_cache upsert (${nctId}): ${error.message}`);
  return rows.length;
}

// ── Canonical dedup persistence (set-based) ──────────────────────────

export interface CanonicalPersistStats {
  criteria_in: number;
  distinct_canonical: number;
  map_edges: number;
}

/**
 * Resolve DB canonical UUIDs by canonical_hash, chunking the `.in()` lookup so a
 * large hash list never overruns the proxy URI limit. Shared by the persistence
 * batch and the live matcher.
 */
export async function resolveCanonicalIdsByHash(
  supabase: SupabaseClient,
  hashes: string[]
): Promise<Map<string, string>> {
  const dbIdByHash = new Map<string, string>();
  for (const part of chunk(hashes, IN_CHUNK)) {
    const { data, error } = await supabase
      .from("canonical_criteria")
      .select("id, canonical_hash")
      .in("canonical_hash", part)
      .eq("criteria_version", CRITERIA_VERSION);
    if (error) throw new Error(`canonical_criteria select: ${error.message}`);
    for (const r of data ?? []) {
      dbIdByHash.set(r.canonical_hash as string, r.id as string);
    }
  }
  return dbIdByHash;
}

/**
 * Collapse a batch of (nct_id, criterion) pairs to the canonical set IN MEMORY,
 * then write distinct canonicals (idempotent) + the N:M map. Returns the DB
 * canonical UUIDs keyed by canonical_hash for downstream verdict work.
 */
export async function persistCanonicalBatch(
  supabase: SupabaseClient,
  items: { nct_id: string; criterion: BinaryCriterion }[]
): Promise<CanonicalPersistStats> {
  const set = buildCanonicalSet(items);
  if (set.canonicals.length === 0) {
    return { criteria_in: items.length, distinct_canonical: 0, map_edges: 0 };
  }

  // 1. Upsert distinct canonicals (ignore duplicates — idempotent across pages).
  const canonicalRows = set.canonicals.map((c) => ({
    criteria_version: c.criteria_version,
    canonical_hash: c.canonical_hash,
    normalized_text: c.normalized_text,
    raw_exemplar_text: c.raw_exemplar_text,
    criterion_type: c.criterion_type,
    referenced_fact_fields: c.referenced_fact_fields,
  }));
  for (const part of chunk(canonicalRows, UPSERT_CHUNK)) {
    const { error: upErr } = await supabase
      .from("canonical_criteria")
      .upsert(part, { onConflict: "canonical_hash,criteria_version", ignoreDuplicates: true });
    if (upErr) throw new Error(`canonical_criteria upsert: ${upErr.message}`);
  }

  // 2. Resolve DB UUIDs for every hash in this batch (chunked `.in()`).
  const hashes = set.canonicals.map((c) => c.canonical_hash);
  const dbIdByHash = await resolveCanonicalIdsByHash(supabase, hashes);

  // 3. Map my synthetic canonical_id → canonical_hash → DB UUID, then write edges.
  const hashByMyId = new Map(set.canonicals.map((c) => [c.canonical_id, c.canonical_hash]));
  const mapRows: Record<string, unknown>[] = [];
  for (const edge of set.edges) {
    const hash = hashByMyId.get(edge.canonical_id);
    const dbId = hash ? dbIdByHash.get(hash) : undefined;
    if (!dbId) continue;
    mapRows.push({
      canonical_id: dbId,
      nct_id: edge.nct_id,
      trial_criterion_id: edge.trial_criterion_id,
    });
  }
  for (const part of chunk(mapRows, UPSERT_CHUNK)) {
    const { error: mapErr } = await supabase
      .from("canonical_criteria_map")
      .upsert(part, { onConflict: "canonical_id,nct_id,trial_criterion_id", ignoreDuplicates: true });
    if (mapErr) throw new Error(`canonical_criteria_map upsert: ${mapErr.message}`);
  }

  return {
    criteria_in: items.length,
    distinct_canonical: set.canonicals.length,
    map_edges: mapRows.length,
  };
}

// ── Verdict cache I/O (for the live 500k matcher) ────────────────────

/** Batch-lookup cached verdicts for a set of canonical UUIDs + a facts hash. */
export async function lookupCachedVerdicts(
  supabase: SupabaseClient,
  canonicalIds: string[],
  patientFactsHash: string
): Promise<{ cached: Map<string, CanonicalVerdict>; missing: string[] }> {
  const cached = new Map<string, CanonicalVerdict>();
  if (canonicalIds.length === 0) return { cached, missing: [] };

  for (const part of chunk(canonicalIds, IN_CHUNK)) {
    const { data, error } = await supabase
      .from("canonical_criteria_verdict")
      .select("canonical_id, status, explanation, missing_information, confidence, needs_review")
      .in("canonical_id", part)
      .eq("patient_facts_hash", patientFactsHash);
    if (error) throw new Error(`verdict lookup: ${error.message}`);

    for (const row of data ?? []) {
      cached.set(row.canonical_id as string, {
        canonical_id: row.canonical_id as string,
        patient_facts_hash: patientFactsHash,
        status: row.status as CanonicalVerdict["status"],
        explanation: (row.explanation as string) ?? "",
        missing_information: (row.missing_information as string[]) ?? [],
        confidence: (row.confidence as number) ?? 0,
        needs_review: Boolean(row.needs_review),
      });
    }
  }
  const missing = canonicalIds.filter((id) => !cached.has(id));
  return { cached, missing };
}

/** Bulk-upsert computed verdicts into the cache. */
export async function cacheVerdicts(
  supabase: SupabaseClient,
  verdicts: CanonicalVerdict[]
): Promise<number> {
  if (verdicts.length === 0) return 0;
  const rows = verdicts.map((v) => ({
    canonical_id: v.canonical_id,
    patient_facts_hash: v.patient_facts_hash,
    status: v.status,
    explanation: v.explanation,
    missing_information: v.missing_information,
    confidence: v.confidence,
    needs_review: v.needs_review ?? false,
  }));
  for (const part of chunk(rows, UPSERT_CHUNK)) {
    const { error } = await supabase
      .from("canonical_criteria_verdict")
      .upsert(part, { onConflict: "canonical_id,patient_facts_hash" });
    if (error) throw new Error(`verdict cache upsert: ${error.message}`);
  }
  return rows.length;
}
