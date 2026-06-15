/**
 * Layered matcher — dedup + projection (spec §6, the core of v0.2).
 *
 * Exact-match ONLY on normalized criterion text (no embeddings). Identical
 * source text guarantees a fanned verdict is valid for every trial it touches;
 * "95% similar" does not (spec §2.3). Fuzzy clustering is deferred until the
 * pilot measures whether exact-match compression is insufficient.
 *
 * In-memory for the pilot (no DB): the tables in spec §4.2 become the structures
 * built and returned here.
 */

import { createHash } from "node:crypto";
import {
  CRITERIA_VERSION,
  type BinaryCriterion,
  type CanonicalCriterion,
  type CanonicalCriterionEdge,
  type CanonicalVerdict,
  type PatientFactField,
  type PatientFacts,
  type ProjectedPatientFacts,
} from "./types";

function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

/**
 * Normalize criterion source text before hashing (spec §6.1):
 *   - lowercase, collapse whitespace,
 *   - strip trial-specific tokens (NCT ids, arm/cohort labels, protocol section
 *     refs),
 *   - PRESERVE clinically load-bearing tokens (doses, line counts, lab
 *     thresholds, biomarker names, temporal words prior/concurrent/within).
 */
export function normalizeCriterionText(text: string): string {
  return (text ?? "")
    .toLowerCase()
    .replace(/nct\s*\d{6,}/g, " ") // NCT ids
    .replace(/\barm\s+[a-z0-9]+\b/g, " ") // arm labels
    .replace(/\bcohort\s+[a-z0-9]+\b/g, " ") // cohort labels
    .replace(/\bsection\s+\d+(?:\.\d+)*\b/g, " ") // protocol section refs
    .replace(/\bappendix\s+[a-z0-9]+\b/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s.;,:-]+|[\s.;,:-]+$/g, "")
    .trim();
}

export function canonicalHash(normalizedText: string, version = CRITERIA_VERSION): string {
  return sha256(normalizedText + "::" + version);
}

/** Stable canonical id derived from the hash (deterministic across runs). */
function canonicalId(hash: string): string {
  return "can_" + hash.slice(0, 16);
}

/**
 * Which PatientFacts fields a criterion references — drives projection (§6.2).
 * Errs toward INCLUSION when unsure (spec §6.3): an extra field is cheaper than
 * a missing relevant one.
 */
export function referencedFactFields(c: BinaryCriterion): PatientFactField[] {
  switch (c.type) {
    case "age":
      return ["age"];
    case "sex":
      return ["sex"];
    case "pregnancy":
      return ["pregnant"];
    case "healthy_volunteer":
      return ["conditions"];
    case "condition":
      return ["conditions", "condition_stage", "comorbidities"];
    case "lab_threshold":
      return ["labs"];
    case "prior_treatment":
      return ["prior_treatments", "medications", "condition_stage", "conditions"];
    case "biomarker":
      return ["biomarkers", "conditions"];
    case "stage":
      return ["condition_stage", "conditions"];
    default:
      // Unknown shape (incl. free-text exclusions) → include the clinically
      // common fields (err to inclusion).
      return ["conditions", "condition_stage", "comorbidities", "prior_treatments", "medications", "biomarkers", "labs"];
  }
}

export interface CanonicalSet {
  canonicals: CanonicalCriterion[];
  edges: CanonicalCriterionEdge[];
  byId: Map<string, CanonicalCriterion>;
  /** total unresolved criteria fed in, BEFORE dedup (for compression metric). */
  totalBeforeDedup: number;
}

/**
 * Build the canonical set from every survivor's LLM-required criteria.
 * Input pairs each criterion with the trial it came from.
 */
export function buildCanonicalSet(
  items: { nct_id: string; criterion: BinaryCriterion }[]
): CanonicalSet {
  const byHash = new Map<string, CanonicalCriterion>();
  const edges: CanonicalCriterionEdge[] = [];

  for (const { nct_id, criterion } of items) {
    const normalized = normalizeCriterionText(criterion.source_text);
    if (!normalized) continue;
    const hash = canonicalHash(normalized);
    const id = canonicalId(hash);

    let canonical = byHash.get(hash);
    if (!canonical) {
      canonical = {
        canonical_id: id,
        criteria_version: CRITERIA_VERSION,
        canonical_hash: hash,
        normalized_text: normalized,
        raw_exemplar_text: criterion.source_text,
        criterion_type: criterion.type,
        referenced_fact_fields: referencedFactFields(criterion),
        hard_filter_allowed: criterion.hard_filter_allowed,
        inclusion_or_exclusion: criterion.inclusion_or_exclusion,
      };
      byHash.set(hash, canonical);
    } else {
      // Union referenced fields across all criteria sharing this hash.
      const fields = new Set<PatientFactField>([
        ...canonical.referenced_fact_fields,
        ...referencedFactFields(criterion),
      ]);
      canonical.referenced_fact_fields = [...fields];
      // Gating: any hard-filter contributor makes the canonical hard-filter capable;
      // exclusion polarity dominates (clearing an exclusion is high-value to ask).
      canonical.hard_filter_allowed ||= criterion.hard_filter_allowed;
      if (criterion.inclusion_or_exclusion === "exclusion") {
        canonical.inclusion_or_exclusion = "exclusion";
      }
    }

    edges.push({
      canonical_id: id,
      nct_id,
      trial_criterion_id: criterion.criterion_id,
    });
  }

  const canonicals = [...byHash.values()];
  const byId = new Map(canonicals.map((c) => [c.canonical_id, c]));
  return { canonicals, edges, byId, totalBeforeDedup: items.length };
}

/**
 * Project patient facts to only the fields referenced by a set of canonical
 * criteria (spec §6.3). Union of referenced fields; missing fields omitted.
 */
export function projectPatientFacts(
  canonicalCriteria: CanonicalCriterion[],
  facts: PatientFacts
): ProjectedPatientFacts {
  const fields = new Set<PatientFactField>();
  for (const c of canonicalCriteria) {
    for (const f of c.referenced_fact_fields) fields.add(f);
  }
  const projected: ProjectedPatientFacts = {};
  for (const f of fields) {
    // Copy the field through with its concrete type.
    (projected as Record<string, unknown>)[f] = facts[f];
  }
  return projected;
}

/** Stable hash of projected facts — the verdict cache key (§6.3). */
export function patientFactsHash(projected: ProjectedPatientFacts): string {
  // Stable key order so equal facts hash equally.
  const ordered = Object.keys(projected)
    .sort()
    .reduce<Record<string, unknown>>((acc, k) => {
      acc[k] = (projected as Record<string, unknown>)[k];
      return acc;
    }, {});
  return sha256(JSON.stringify(ordered));
}

/**
 * In-memory verdict cache keyed by (canonical_id, patient_facts_hash) — spec
 * §6.4. Re-running the same patient against the corpus is nearly free.
 */
export class VerdictCache {
  private map = new Map<string, CanonicalVerdict>();
  hits = 0;
  misses = 0;

  private key(canonicalId: string, factsHash: string): string {
    return `${canonicalId}::${factsHash}`;
  }

  get(canonicalId: string, factsHash: string): CanonicalVerdict | undefined {
    const v = this.map.get(this.key(canonicalId, factsHash));
    if (v) this.hits++;
    else this.misses++;
    return v;
  }

  set(canonicalId: string, factsHash: string, verdict: CanonicalVerdict): void {
    this.map.set(this.key(canonicalId, factsHash), verdict);
  }

  has(canonicalId: string, factsHash: string): boolean {
    return this.map.has(this.key(canonicalId, factsHash));
  }
}
