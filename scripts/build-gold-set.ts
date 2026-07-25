/**
 * Gold-set seeder (Phase 1 — measurement foundation).
 *
 * Populates evals/fixtures/layered-validation.json with machine-proposed
 * relevance labels so the validation harness's recall/precision/false-exclusion
 * metrics activate. For each patient profile, an LLM JUDGE rates every demo trial
 * as match / non_match / ambiguous based on true clinical relevance + plausible
 * eligibility.
 *
 * Why a judge (not a rule): the labels must be INDEPENDENT of the retriever's own
 * condition-synonym logic, or recall/precision would be circular and trivially
 * 100%. The judge is a separate process; the deterministic retrieval it grades
 * runs with llm:false.
 *
 * Honesty: labels are `source: "llm-seed-v0"`, machine-proposed, and meant to be
 * human-reviewed (see docs/eval/GOLD_SET_REVIEW.md). Do NOT later grade the
 * matcher's own LLM *verdict* accuracy against labels from the same model family.
 *
 * Run: npm run gold:build   (needs ANTHROPIC_API_KEY). Paid once; output committed.
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { llmCompleteWithUsage } from "@/lib/llm/client";
import { estimateCost, sumUsage } from "@/lib/llm/pricing";
import type { LlmUsage } from "@/lib/llm/client";
import type { AppTrialRow, PatientFormInput } from "@/lib/matching/layered/normalize";

const JUDGE_MODEL = process.env.GOLD_JUDGE_MODEL ?? "claude-sonnet-4-6";

type Label = "match" | "non_match" | "ambiguous";

interface LabelEntry {
  profile_id: string;
  nct_id: string;
  label: Label;
  gold_match: boolean;
  source: string;
  model: string;
  rationale: string;
}

const SYSTEM = `You are a clinical-trial relevance judge building a RETRIEVAL validation gold set.
The goal is recall: a "match" is a trial a good search SHOULD surface for this patient — i.e. it targets the patient's condition (or its accepted subtype/synonym) and the patient is NOT clearly excluded.
Label each trial:
- "match": targets the patient's condition/disease area AND no CLEAR disqualifier. IMPORTANT: missing/unknown eligibility detail does NOT block a match — only a stated, definite exclusion does. A generic "Breast Cancer" trial IS a match for a breast-cancer patient even if biomarker/stage requirements aren't spelled out. Mark gold-worthy condition-relevant trials as match.
- "non_match": clearly different disease, OR a CLEAR hard exclusion given the stated patient facts (wrong sex; age out of the trial's range; a biomarker-specific trial that requires the OPPOSITE of the patient's known status, e.g. a HER2-POSITIVE-only trial for a HER2-NEGATIVE patient; healthy-volunteers-only for a patient with active disease).
- "ambiguous": related disease AREA but a meaningfully different specific indication, where true relevance is genuinely unclear.
Do NOT reward shallow keyword overlap across different diseases. But DO be generous about eligibility uncertainty within the right disease — recall matters more than precision here.
Return ONLY a JSON array, one object per trial, in input order:
[{"nct_id":"NCT...","label":"match|non_match|ambiguous","rationale":"<= 15 words"}]`;

function patientSummary(p: PatientFormInput & { profile_id: string; label: string }): string {
  const labs = Object.entries(p.labs ?? {}).map(([k, v]) => `${k}=${v}`).join(", ");
  const bio = Object.entries(p.biomarkers ?? {}).map(([k, v]) => `${k}:${v}`).join(", ");
  return [
    `Conditions: ${(p.conditions ?? []).join(", ") || "(none given)"}`,
    p.condition_stage ? `Stage: ${p.condition_stage}` : "",
    `Age: ${p.age ?? "?"}  Sex: ${p.sex ?? "?"}  Pregnant: ${p.pregnant ?? "?"}`,
    bio ? `Biomarkers: ${bio}` : "",
    (p.prior_treatments ?? []).length ? `Prior treatments: ${(p.prior_treatments ?? []).join(", ")}` : "",
    (p.comorbidities ?? []).length ? `Comorbidities: ${(p.comorbidities ?? []).join(", ")}` : "",
    labs ? `Labs/vitals: ${labs}` : "",
  ].filter(Boolean).join("\n");
}

function trialBlurb(t: AppTrialRow): string {
  const elig = (t.eligibility_criteria ?? t.criteria_text ?? "").replace(/\s+/g, " ").slice(0, 360);
  return [
    `nct_id: ${t.nct_id}`,
    `title: ${(t.title ?? t.brief_title ?? "").slice(0, 140)}`,
    `condition: ${t.condition ?? "?"}  phase: ${t.phase ?? "?"}  age: ${t.age_min ?? "?"}-${t.age_max ?? "?"}  sex: ${t.gender ?? "?"}`,
    elig ? `eligibility: ${elig}` : "",
  ].filter(Boolean).join("\n");
}

function parseJudge(text: string): { nct_id: string; label: Label; rationale: string }[] {
  let s = text.trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) s = fence[1].trim();
  const start = s.indexOf("[");
  const end = s.lastIndexOf("]");
  if (start !== -1 && end !== -1) s = s.slice(start, end + 1);
  const arr = JSON.parse(s) as { nct_id: string; label: string; rationale?: string }[];
  return arr.map((r) => ({
    nct_id: String(r.nct_id),
    label: (["match", "non_match", "ambiguous"].includes(r.label) ? r.label : "ambiguous") as Label,
    rationale: String(r.rationale ?? "").slice(0, 160),
  }));
}

async function main() {
  const trials = (JSON.parse(readFileSync(resolve(process.cwd(), "evals/fixtures/demo-trials.json"), "utf8")) as { trials: AppTrialRow[] }).trials;
  const profiles = (JSON.parse(readFileSync(resolve(process.cwd(), "evals/fixtures/layered-patients.json"), "utf8")) as {
    profiles: (PatientFormInput & { profile_id: string; label: string })[];
  }).profiles;

  const trialById = new Map(trials.map((t) => [String(t.nct_id), t]));
  const entries: LabelEntry[] = [];
  const usages: LlmUsage[] = [];

  // Chunk trials per profile so the judge's JSON output never truncates.
  const CHUNK = 50;
  const trialChunks: AppTrialRow[][] = [];
  for (let i = 0; i < trials.length; i += CHUNK) trialChunks.push(trials.slice(i, i + CHUNK));

  for (const profile of profiles) {
    const counts = { match: 0, non_match: 0, ambiguous: 0 };
    for (const tchunk of trialChunks) {
      const user = `PATIENT (${profile.profile_id} — ${profile.label}):\n${patientSummary(profile)}\n\nTRIALS (${tchunk.length}):\n${tchunk.map(trialBlurb).join("\n---\n")}`;
      const { text, usage } = await llmCompleteWithUsage({
        system: [{ text: SYSTEM, cache: true }],
        messages: [{ role: "user", content: user }],
        maxTokens: 4096,
        model: JUDGE_MODEL,
      });
      usages.push(usage);
      for (const j of parseJudge(text)) {
        if (!trialById.has(j.nct_id)) continue;
        entries.push({
          profile_id: profile.profile_id,
          nct_id: j.nct_id,
          label: j.label,
          gold_match: j.label === "match",
          source: "llm-seed-v0",
          model: JUDGE_MODEL,
          rationale: j.rationale,
        });
        counts[j.label]++;
      }
    }
    console.log(`  ${profile.profile_id}: → ${counts.match} match / ${counts.ambiguous} ambiguous / ${counts.non_match} non_match`);
  }

  const totalUsage = sumUsage(usages);
  const cost = estimateCost(totalUsage, JUDGE_MODEL);

  // Write the gold set (validate-matcher reads `.entries`).
  const out = {
    _instructions: "Machine-seeded relevance gold set (source: llm-seed-v0). gold_match drives recall@K / precision@10; label != non_match means the trial must NOT be hard-excluded (false-exclusion metric). These are MACHINE-PROPOSED v0 labels — review/correct in docs/eval/GOLD_SET_REVIEW.md, then bump source as you verify. Regenerate with `npm run gold:build`.",
    _meta: { judge_model: JUDGE_MODEL, generated_by: "scripts/build-gold-set.ts", profiles: profiles.length, trials: trials.length, entries: entries.length, est_cost_usd: Number(cost.toFixed(4)) },
    entries,
  };
  writeFileSync(resolve(process.cwd(), "evals/fixtures/layered-validation.json"), JSON.stringify(out, null, 2));

  // Human-review doc.
  mkdirSync(resolve(process.cwd(), "docs/eval"), { recursive: true });
  const md: string[] = [];
  md.push(`# Gold-set review (v0 — machine-proposed)`, "");
  md.push(`Judge: \`${JUDGE_MODEL}\` · ${entries.length} labels across ${profiles.length} profiles × ${trials.length} trials · est. seed cost $${cost.toFixed(4)}`, "");
  md.push(`These labels were proposed by an LLM judge to activate the validation metrics. **Review and correct** — flip wrong labels directly in \`evals/fixtures/layered-validation.json\` (\`label\` + \`gold_match\`) and change that row's \`source\` to \`human-reviewed\`. Only \`gold_match:true\` counts toward recall/precision; only \`non_match\` permits a hard exclusion.`, "");
  for (const profile of profiles) {
    md.push(`## ${profile.profile_id} — ${profile.label}`, "");
    md.push(`| nct_id | label | gold | rationale |`, `|---|---|---|---|`);
    for (const e of entries.filter((x) => x.profile_id === profile.profile_id)) {
      md.push(`| ${e.nct_id} | ${e.label} | ${e.gold_match ? "✓" : ""} | ${e.rationale.replace(/\|/g, "/")} |`);
    }
    md.push("");
  }
  writeFileSync(resolve(process.cwd(), "docs/eval/GOLD_SET_REVIEW.md"), md.join("\n"));

  console.log(`\nGold set → evals/fixtures/layered-validation.json (${entries.length} labels)`);
  console.log(`Review doc → docs/eval/GOLD_SET_REVIEW.md`);
  console.log(`Seed cost (${JUDGE_MODEL}): $${cost.toFixed(4)}  [in ${totalUsage.input_tokens} / out ${totalUsage.output_tokens} tokens]`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
