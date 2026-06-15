# ClinicalMatchMate — Layered Trial Matcher

**Status:** Build spec, v0.2
**Owner:** James
**Supersedes:** the initial layered-matcher draft
**Build target:** 141-trial pilot subset, no production migrations, no PHI to external tools

---

## Audit — existing repo data structures (filled during v0.2 build, spec §12 task 1)

Where trial data and fields live in this repo (reused by the layered pilot, not rebuilt):

- **Trials:** `public.trial_core` (`nct_id`, `title`, `brief_title`, `status`, `phase`, `sponsor`, `brief_summary`, `condition_cluster[]`) — `supabase/migrations/001_initial_schema.sql`.
- **Sites:** `public.trial_site` (`nct_id`, `facility_name`, `city`/`state`/`country`/`zip`, `lat`/`lng`, `is_recruiting`).
- **Eligibility (raw + structured fields):** `public.trial_eligibility_raw` (`raw_criteria_text`, **`min_age`**, **`max_age`**, **`sex`** = `ALL`/`MALE`/`FEMALE`, **`accepts_healthy_volunteers`**). These structured fields are populated WITHOUT an LLM and drive the deterministic age/sex/healthy-volunteer filters.
- **Parsed criteria (CTML):** `public.trial_eligibility_structured.ctml_json` → `CTMLDocument` (`lib/schema/ctml.ts`). The layered pilot sources its residual free-text (LLM-routed) criteria from these already-parsed criteria — no re-parsing.
- **Seed:** `scripts/import/seed-demo.ts` loads ~150 recruiting trials across ~15 conditions (the pilot subset).

Layered v0.2 implementation lives under **`lib/matching/layered/`** with pilot/test scripts `scripts/run-layered-trial-matcher-pilot.ts` and `scripts/test-layered-matcher.ts`. Per the build decisions: standalone pilot (live `/api/match/*` untouched), in-memory caches with JSON artifacts (no migrations), offline-first with `--llm` opt-in. The spec's `TrialMatchResult` is exported as `LayeredMatchResult` to avoid colliding with `lib/schema/ctml.ts`.

---

## 0. Purpose

Build a trial matcher that **never asks an LLM to read full eligibility text for every trial**. Instead it narrows aggressively with free deterministic logic, then spends LLM tokens only on the small residue of genuinely ambiguous clinical criteria — and even then, spends them **once per distinct criterion, not once per trial.**

This document is the formal source of truth for the build. It is written so a Claude Code / Codex session can implement it directly. The build prompt is in §12.

The architecture mirrors the two-stage retrieve → criterion-level evaluate → rank pattern established by TrialGPT (retrieval recalls the large majority of relevant trials from a small fraction of the corpus; matching is done per-criterion with explanations rather than one opaque pass). We extend it with four context-window optimizations described in §1.

---

## 1. What changed from v0.1 and why

The v0.1 plan correctly narrowed *trials*. This version also narrows *what each surviving trial costs in context*, which is where token spend and clinical relevance are actually won or lost.

| # | Optimization | Problem it solves | Risk control |
|---|---|---|---|
| 1 | **Batch criteria across trials in one LLM call** | v0.1 implied one call per trial, re-paying patient-facts + rubric cost N times | Each criterion is self-contained (own ID + source text); model instructed to evaluate independently |
| 2 | **Exact-hash criteria dedup → canonical set** | Trials reuse boilerplate eligibility language; v0.1 re-evaluated identical text repeatedly | v0.1 ships **exact-match only**; fuzzy clustering deferred until measured |
| 3 | **Project patient facts to referenced fields** | v0.1 sent the full patient profile regardless of which fields a criterion needs | Projection is additive-safe: when unsure which fields matter, include them |
| 4 | **Deterministic labs (arithmetic, never LLM)** | v0.1 routed lab thresholds to the LLM; the comparison is arithmetic, only the *threshold extraction* is hard | LLM touches a lab criterion only when threshold wording is non-standard |

**Net effect:** dedup shrinks *what* is evaluated, batching shrinks the *overhead per evaluation*, projection and labs shrink *each payload*. These stack multiplicatively, not additively.

---

## 2. Design principles (non-negotiable)

1. **Recall first, precision later.** The deterministic layer's job is to remove obvious non-matches, not to prove eligibility. **Hard-exclude only on clear violation of a hard criterion.** Otherwise keep the trial and mark the open item.
2. **Cost is dominated by surviving trials, not removed ones.** Removing trials is the easy 80%; the engineering value is in §1 items 1–4.
3. **A fanned verdict must be valid for every trial it touches.** This is why v0.1 dedup is exact-match only — identical source text guarantees the verdict transfers; "95% similar" does not (one word like *prior* vs *concurrent*, or *≥1 line* vs *≥2 lines*, is clinically load-bearing).
4. **Source text is a fallback, not a default.** Send structured fields where the parser produced them; send raw source text only for criteria the parser couldn't resolve.
5. **No eligibility guarantees, ever.** User-facing language is "potential match" / "may be relevant" / "worth discussing with your clinician or research team" / "eligibility must be confirmed by the study team." Never "qualifies" or "eligible."
6. **Server-only matching logic. No PHI to external tools.**

---

## 3. End-to-end flow

```
1. Normalize trials                          (Layer 0)
2. Cache structured eligibility features     (Layer 0 → trial_criteria_cache)
3. Deterministic hard filters (conservative) (Layer 1)
4. For survivors, collect unresolved criteria(Layer 2 output)
5. Dedup unresolved criteria → canonical set  ← NEW (exact hash)
6. Project patient facts to referenced fields ← NEW
7. ONE batched LLM call: facts once + canonical criteria list  ← NEW
8. Fan canonical verdicts back to all sharing trials           ← NEW
9. Rank survivors, return potential matches with per-trial source explanations
```

Steps 1–4 and 9 are conceptually unchanged from v0.1. The new work is concentrated in 5–8.

---

## 4. Data model

### 4.1 `trial_criteria_cache` (per-trial extraction cache)

```sql
create table trial_criteria_cache (
  id uuid primary key default gen_random_uuid(),
  nct_id text not null,
  criteria_version text not null default 'v0.2',
  source_hash text not null,                 -- hash of raw eligibility text; re-extract on change
  extracted_at timestamptz default now(),

  structured_fields jsonb not null,          -- age/sex/healthy_volunteer/phase/status/conditions
  inclusion_binary jsonb not null default '[]',
  exclusion_binary jsonb not null default '[]',
  llm_required_criteria jsonb not null default '[]',

  parser_stats jsonb,
  needs_review boolean default false,
  unique (nct_id, criteria_version)
);
```

### 4.2 `canonical_criteria` (dedup layer) — NEW

Stores one row per **distinct** unresolved criterion across the corpus, so the LLM verdict is computed once and reused.

```sql
create table canonical_criteria (
  id uuid primary key default gen_random_uuid(),
  criteria_version text not null default 'v0.2',
  canonical_hash text not null,              -- hash of normalized source text (see §6)
  normalized_text text not null,             -- lowercased, whitespace-collapsed, trial-token-stripped
  raw_exemplar_text text not null,           -- one human-readable example for display/debug
  criterion_type text,                       -- e.g. prior_treatment, lab_threshold, condition_nuance
  referenced_fact_fields text[] default '{}',-- patient fields this criterion needs (drives §6 projection)
  created_at timestamptz default now(),
  unique (canonical_hash, criteria_version)
);

create table canonical_criteria_map (
  canonical_id uuid references canonical_criteria(id),
  nct_id text not null,
  trial_criterion_id text not null,          -- the per-trial criterion_id this canonical covers
  primary key (canonical_id, nct_id, trial_criterion_id)
);

-- Cached verdicts so a canonical criterion is only sent to the LLM once per patient class.
create table canonical_criteria_verdict (
  canonical_id uuid references canonical_criteria(id),
  patient_facts_hash text not null,          -- hash of the PROJECTED facts (only relevant fields)
  status text not null,                      -- met | not_met | possibly_met | unknown_patient_data
  explanation text,
  missing_information text[] default '{}',
  confidence numeric,
  evaluated_at timestamptz default now(),
  primary key (canonical_id, patient_facts_hash)
);
```

> **Do not apply these as production migrations.** Create them as local/dev migrations or a seed model per current repo conventions.

---

## 5. Type definitions

```ts
// ---- Trial side ----
interface TrialNormalized {
  nct_id: string;
  title: string;
  status: string;
  conditions: string[];
  interventions: string[];
  phases: string[];
  locations: TrialLocation[];
  min_age: number | null;
  max_age: number | null;
  sex: "all" | "male" | "female";
  accepts_healthy_volunteers: boolean | null;
  eligibility_text_raw: string;
  inclusion_text: string;
  exclusion_text: string;
}

interface BinaryCriterion {
  criterion_id: string;
  type: CriterionType;            // age | sex | pregnancy | healthy_volunteer | condition |
                                  // stage | biomarker | prior_treatment | lab_threshold | other
  operator: string;               // ">=", "<", "has_condition", "is_not", etc.
  value: string | number | null;
  source_text: string;
  inclusion_or_exclusion: "inclusion" | "exclusion";
  confidence: number;
  parser: string;                 // "regex" | "dictionary" | "lab_threshold" | ...
  hard_filter_allowed: boolean;   // gate for whether this may cause a hard exclusion in v0.2
}

// ---- Patient side ----
interface PatientFacts {
  age: number | null;
  sex: "male" | "female" | null;
  pregnant: boolean | null;
  conditions: string[];
  condition_stage: string | null;
  biomarkers: Record<string, string>;     // { HER2: "negative", ... }
  prior_treatments: string[];
  labs: Record<string, number>;           // { ANC: 1800, platelets: 150000, ... }
  zip: string | null;
  travel_radius_miles: number | null;
  preferences: Record<string, boolean>;
}

// Projection: only the fields a given criterion set references (§6).
type ProjectedPatientFacts = Partial<PatientFacts>;

// ---- Results ----
type CriterionStatus =
  | "met"
  | "not_met"
  | "unknown_patient_data"
  | "requires_llm_review";

type LlmCriterionStatus =
  | "met"
  | "not_met"
  | "possibly_met"
  | "unknown_patient_data";

type TrialLevelStatus =
  | "likely_potential_match"
  | "possible_match_missing_info"
  | "unlikely_match"
  | "excluded"
  | "needs_clinical_review";

interface CriterionEvaluationResult {
  criterion_id: string;
  status: CriterionStatus;
  reason?: string;
}

interface DeterministicMatchResult {
  nct_id: string;
  hard_exclusions: CriterionEvaluationResult[];
  met_criteria: CriterionEvaluationResult[];
  unknown_criteria: CriterionEvaluationResult[];
  llm_required_criteria: BinaryCriterion[];
  pre_llm_score: number;
  explanation_summary: string;
}

// ---- LLM batch contract (§7) ----
interface LlmBatchReviewInput {
  patient_facts: ProjectedPatientFacts;     // sent ONCE for the whole batch
  canonical_criteria: {
    canonical_id: string;
    criterion_type: string;
    text: string;                           // normalized or raw exemplar
    why_llm_needed: string;
  }[];
}

interface LlmBatchReviewOutput {
  verdicts: {
    canonical_id: string;
    status: LlmCriterionStatus;
    explanation: string;
    missing_information: string[];
    confidence: number;
  }[];
}

interface TrialMatchResult {
  nct_id: string;
  title: string;
  trial_level_result: TrialLevelStatus;
  matched_criteria: CriterionEvaluationResult[];
  open_criteria: { criterion_id: string; source_text: string; status: string }[];
  rank_score: number;
  user_facing_summary: string;              // "potential match" framing only
}
```

---

## 6. Dedup + projection mechanics (the core of v0.2)

### 6.1 Normalization (for the canonical hash)

Before hashing a criterion's source text:

1. Lowercase.
2. Collapse all whitespace to single spaces; trim.
3. Strip trial-specific tokens: NCT IDs, sponsor names, drug brand names where a generic exists, arm labels (e.g. "Arm A"), and standalone numbers that are protocol section refs (not clinical values).
4. Do **not** strip clinically meaningful tokens (doses, line counts, lab thresholds, biomarker names, temporal words like *prior/concurrent/within*).

`canonical_hash = sha256(normalized_text + criteria_version)`.

> v0.2 uses **exact-match on the normalized text only.** No embedding similarity. Measure exact-match compression first (§10); only add fuzzy clustering if the data shows it's needed, and only behind a manual-review gate because near-duplicates can diverge on one load-bearing word.

### 6.2 Build the canonical set

For each surviving trial's `llm_required_criteria`:
- compute `canonical_hash`; upsert into `canonical_criteria`;
- record the (canonical_id → nct_id, trial_criterion_id) edge in `canonical_criteria_map`;
- populate `referenced_fact_fields` from the parser's annotation of which `PatientFacts` keys the criterion mentions (e.g. a prior-treatment criterion references `["prior_treatments", "condition_stage"]`).

### 6.3 Fact projection

For a given LLM batch, the projected patient facts = the **union of `referenced_fact_fields`** across the canonical criteria in that batch. When the parser cannot confidently determine referenced fields, include the field (projection errs toward inclusion — a missing relevant fact is worse than an extra one). `patient_facts_hash = sha256(projected facts JSON)` and is used as the verdict cache key.

### 6.4 Verdict reuse

Before sending a canonical criterion to the LLM, check `canonical_criteria_verdict` for a row matching `(canonical_id, patient_facts_hash)`. If present, reuse it. This means re-running the same patient against the corpus is nearly free after the first pass.

---

## 7. The LLM batching contract

**One call per token-bounded batch**, not per trial. Patient facts appear once; criteria are a flat list keyed by `canonical_id`.

**System instruction (fixed):**
> You evaluate clinical-trial eligibility criteria against a structured patient profile. Evaluate **each criterion independently** — never let one criterion's reasoning affect another. For each criterion return one of: `met`, `not_met`, `possibly_met`, `unknown_patient_data`. When patient data is insufficient, return `unknown_patient_data` and list the missing information. Never state the patient "qualifies" or "is eligible." Return JSON only, matching the schema, no prose outside it.

**Input** = `LlmBatchReviewInput` (§5). **Output** = `LlmBatchReviewOutput` (§5), parsed strictly; strip code fences before `JSON.parse`; on parse failure, fall back to marking those canonical criteria `unknown_patient_data` and flag `needs_review`.

**Batching rule:** accumulate canonical criteria into a batch until projected-facts + criteria approach the token budget, then flush. Target a small number of calls for the whole pilot, not one per trial.

**Independence safeguard:** because criteria are self-contained (own text, own ID) and the instruction mandates independent evaluation, batching does not create cross-contamination in practice. If a future eval shows contamination, reduce batch size before abandoning batching.

---

## 8. Deterministic labs (never the LLM for arithmetic)

Split lab handling into two jobs:

1. **Threshold extraction (once per canonical criterion, cached).** Parse "ANC ≥ 1500/µL", "platelets > 100,000", "creatinine clearance ≥ 60 mL/min" into `{ analyte, operator, value, unit }`. Standard wording → `lab_threshold` parser, deterministic. Non-standard wording ("adequate hepatic function per institutional standards") → route to LLM **once**, as a canonical criterion.
2. **Comparison (pure arithmetic, every time).** If the patient has the analyte value, compare directly: `met` / `not_met`. If absent, `unknown_patient_data`. **This never touches the LLM.**

Labs are likely your highest-volume criterion type; keeping the arithmetic out of context is a large, safe win.

---

## 9. Deterministic filters (Layer 1) — hard vs soft in v0.2

**Hard-exclude-allowed in v0.2** (high confidence, low ambiguity):
- recruitment status (non-recruiting removed unless user opts in)
- age (outside min/max)
- sex (incompatible)
- pregnancy/lactation (clear exclusion)
- healthy-volunteer mismatch
- location (outside travel radius → exclude or down-rank per preference)
- condition — **only at high confidence** via MeSH/synonym table

**Soft / route-to-LLM in v0.2** (keep the trial, mark the item):
- disease stage, biomarker, prior-treatment count, performance status, non-standard labs, any low-confidence condition match.

Condition normalization uses AACT MeSH fields + a local CMM synonym table (e.g. lung cancer / NSCLC / adenocarcinoma of lung / metastatic NSCLC map to related concepts). Treat condition as "binary-ish," not strictly binary.

---

## 10. Measurement harness (run after the build)

The pilot's job is **not** to find every perfect match. It is to prove (a) context reduction and (b) that we don't wrongly exclude trials that should stay in the pool.

### 10.1 Metrics

| Metric | Target | Why it matters |
|---|---|---|
| % trials removed by structured filters | 40–70% | Layer 1 effectiveness |
| **% unresolved criteria collapsed by exact-hash dedup** | measure (no target yet) | the v0.2 thesis — report actual compression |
| % criteria classified without LLM | 50–75% | deterministic coverage |
| % criteria sent to LLM (after dedup) | 25–50% | residual LLM load |
| **LLM calls for full pilot run** | small constant, not O(trials) | batching effectiveness |
| **false hard-exclusion rate** | as close to 0 as possible | the safety-critical number |
| avg tokens per surviving trial after filtering | reduce 60%+ vs full-context | core cost claim |
| avg latency per match run | materially lower than full-context | UX |
| explainability | every exclusion has criterion + per-trial source text | safety positioning |

> The dedup-compression and LLM-call-count rows are the headline numbers that validate v0.2 specifically. Report them prominently.

### 10.2 Manual validation set

From the 141 trials, hand-label: 20 obvious matches, 20 obvious non-matches, 20 ambiguous, 10 random. Then compare for ≥3 sample patient profiles:

```
deterministic result      vs human reviewer
layered (det + LLM) result vs human reviewer
full-context LLM result   vs layered result
```

Watch the **false-exclusion** column above all others. Early on, hard filters should be conservative even at the cost of precision.

---

## 11. Ranking (Layer 9)

Rank survivors by, in priority order:
1. hard exclusion absent (gate)
2. condition-match confidence
3. number of inclusion criteria met
4. number of missing required facts (fewer is better)
5. distance within travel radius
6. recruiting-status freshness (verify against live ClinicalTrials.gov API before display; AACT for bulk filtering, API for freshness)
7. patient preferences (placebo avoidance, remote/hybrid)
8. unresolved-criteria score from the LLM

Map to user-facing `TrialLevelStatus` with "potential match" framing only.

---

## 12. Claude Code / Codex build prompt

> Paste the block below into the build session. It is self-contained.

```
You are working in the ClinicalMatchMate codebase. Implement v0.2 of the layered
clinical trial matcher per docs/trials/TRIAL_MATCHER_LAYERED_PLAN.md.

GOAL
Reduce LLM usage by (a) deterministic/binary filtering before any LLM call, and
(b) deduplicating unresolved criteria into a canonical set evaluated ONCE via a
single batched LLM call, with verdicts fanned back to all sharing trials.

LANGUAGE RULE (hard constraint)
Never say a patient "qualifies" or "is eligible." Use "potential match," "may be
relevant," "worth discussing with your clinician or research team," and
"eligibility must be confirmed by the study team."

SCOPE
Use the 141-trial subset already in the repo/seed data. No production migration.
No PHI to external tools. Server-only parsing/matching logic. Keep changes scoped
to the trial matcher.

TASKS
1. Audit existing trial data structures. Find where trials are stored and which
   fields exist (nct_id, title, status, conditions, interventions, phase,
   locations, min_age, max_age, sex, healthy_volunteers, eligibility text).
   Record findings at the top of this plan file under an "Audit" heading.

2. Add the TypeScript types from §5 (TrialNormalized, BinaryCriterion,
   PatientFacts, ProjectedPatientFacts, the status unions, DeterministicMatchResult,
   LlmBatchReviewInput, LlmBatchReviewOutput, TrialMatchResult).

3. Add local/dev migrations or models (per repo convention, NOT production) for:
   trial_criteria_cache, canonical_criteria, canonical_criteria_map,
   canonical_criteria_verdict — schemas in §4.

4. Build server-only deterministic extractors: age, sex, pregnancy/lactation,
   healthy_volunteer, condition, stage, biomarker, prior_treatment, lab_threshold.
   Each extracted criterion retains: criterion_id, type, operator, value,
   source_text, inclusion_or_exclusion, confidence, parser, hard_filter_allowed.
   In v0.2 only these may cause hard exclusions: age, sex, pregnancy/lactation,
   healthy_volunteer, location, recruitment status, high-confidence condition.

5. Build labs the deterministic way (§8): threshold extraction once per canonical
   criterion (cached); comparison is pure arithmetic and NEVER calls the LLM.
   Only non-standard threshold wording routes to the LLM, once, as a canonical.

6. Build normalizePatientProfile(formInput) -> PatientFacts.

7. Build evaluateDeterministicCriteria(patientFacts, trialCriteriaCache) returning
   DeterministicMatchResult. Safety rule: when uncertain, do NOT exclude — mark
   unknown_patient_data or requires_llm_review.

8. Build the dedup + projection layer (§6):
   - normalizeCriterionText() and canonical hashing (exact-match only, v0.2)
   - upsert canonical_criteria + canonical_criteria_map
   - projectPatientFacts(canonicalCriteria, patientFacts) -> ProjectedPatientFacts
     (union of referenced_fact_fields; err toward including a field when unsure)
   - verdict cache lookup by (canonical_id, patient_facts_hash)

9. Build the batched LLM boundary (§7) but do NOT require a live LLM call to run
   the pilot: prepareLlmBatchReviewInput(projectedFacts, canonicalCriteria) ->
   LlmBatchReviewInput. Patient facts appear once; criteria are a flat keyed list.
   Provide a parse-and-validate path for LlmBatchReviewOutput (strip code fences;
   on failure mark those canonicals unknown_patient_data + needs_review).

10. Tests:
    - age >= / < ; male-only / female-only ; pregnant exclusion ;
      healthy-volunteer mismatch ; high-confidence condition match ;
      ambiguous condition does NOT hard-exclude ;
      lab threshold with patient value -> deterministic met/not_met (no LLM) ;
      non-standard lab wording -> routed to canonical/LLM ;
      prior-treatment criterion -> routed to LLM ;
      two trials with identical criterion text -> ONE canonical, verdict fanned ;
      full 141-trial run returns parser + dedup + batch stats.

11. Pilot script scripts/run-layered-trial-matcher-pilot.ts that:
    - loads the 141 trials, extracts binary criteria,
    - runs deterministic matching for >=3 sample patient profiles,
    - builds the canonical set and reports:
      total trials, trials removed by hard filters, trials retained,
      criteria extracted without LLM, criteria routed to LLM BEFORE dedup,
      canonical criteria count AFTER dedup, dedup compression ratio,
      number of LLM batches/calls that WOULD be made,
      estimated token reduction vs full-context, top potential matches,
      excluded trials with per-trial source-text reasons.

OUTPUT
Return: minimal diff with file paths; full contents of new files; migration/model
files; test commands; pilot run command; manual QA checklist (map to §10.2).
```

---

## 13. Open questions to resolve by measurement (not by guessing now)

1. **Survivor count and criteria depth per patient.** Unknown at spec time. The pilot's stats output answers this. If survivors are few with shallow criteria, batching/dedup are nice-to-haves; if many and deep, they are the whole game. Build them now, tune after the numbers.
2. **Exact-hash dedup compression.** Report the actual ratio (§10.1). If high, exact-match is sufficient; if disappointing, evaluate fuzzy clustering behind a manual-review gate — never silently.
3. **Verdict-cache hit rate across patients.** Tells you how much the canonical layer pays off on repeated runs.

---

## 14. Bottom line

```
1. Pull / normalize trials
2. Cache structured eligibility features
3. Apply free deterministic filters first (recall-protecting)
4. Collect unresolved criteria for survivors
5. Dedup to a canonical set (exact hash, v0.2)
6. Project patient facts to only the referenced fields
7. ONE batched LLM call: facts once + canonical criteria
8. Fan verdicts back to all sharing trials (+ cache)
9. Rank and return potential matches with per-trial source explanations
```

Cheaper, faster, safer, explainable, and validatable on the 141-trial subset —
with the dedup-compression and LLM-call-count metrics as the proof points that
v0.2 earned its added structure.
