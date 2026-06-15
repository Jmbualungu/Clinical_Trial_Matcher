/**
 * Validation harness (spec §C, §Phase 5) — the system-level confidence layer.
 *
 * Runs the matcher over the demo corpus for each labeled patient and computes,
 * with Wilson 95% confidence intervals:
 *   - false hard-exclusion rate   (safety-critical — a should-keep trial excluded)
 *   - recall@50 / recall@20       (gold-match trials surfaced in the top K)
 *   - precision@10                (top-10 that are gold matches)
 *   - unknown-data rate           (criteria we couldn't resolve)
 *   - explanation completeness    (every exclusion cites criterion + source)
 *
 * Offline (no LLM/DB): uses evals/fixtures/demo-trials.json + layered-patients +
 * layered-validation labels. Writes evals/reports/validation-dashboard.md.
 *
 * Run: npx tsx scripts/validate-matcher.ts   (npm run validate:matcher)
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { readFileSync, writeFileSync } from "fs";
import { normalizeAppTrial, normalizePatientProfile, type AppTrialRow, type PatientFormInput } from "@/lib/matching/layered/normalize";
import { isCandidate } from "@/lib/matching/layered/candidates";
import { runLayeredPilot, type TrialInput } from "@/lib/matching/layered/pilot";

interface LabelEntry {
  profile_id: string;
  nct_id: string;
  label: "match" | "non_match" | "ambiguous" | "random";
  gold_match?: boolean;
}

/** Wilson score interval for a binomial proportion. */
function wilson(k: number, n: number, z = 1.96): [number, number] {
  if (n === 0) return [0, 0];
  const p = k / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const centre = (p + z2 / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / denom;
  return [Math.max(0, centre - margin), Math.min(1, centre + margin)];
}

function pctCI(k: number, n: number): string {
  if (n === 0) return "n/a (0 labeled)";
  const [lo, hi] = wilson(k, n);
  return `${((k / n) * 100).toFixed(1)}% [${(lo * 100).toFixed(1)}–${(hi * 100).toFixed(1)}] (${k}/${n})`;
}

async function main() {
  const trialsRaw = JSON.parse(readFileSync(resolve(process.cwd(), "evals/fixtures/demo-trials.json"), "utf8")) as { trials: AppTrialRow[] };
  const trials: TrialInput[] = trialsRaw.trials.map((r) => ({ trial: normalizeAppTrial(r), ctml: null }));
  const profiles = (JSON.parse(readFileSync(resolve(process.cwd(), "evals/fixtures/layered-patients.json"), "utf8")) as {
    profiles: (PatientFormInput & { profile_id: string; label: string })[];
  }).profiles;
  const labels = (JSON.parse(readFileSync(resolve(process.cwd(), "evals/fixtures/layered-validation.json"), "utf8")) as { entries: LabelEntry[] }).entries ?? [];

  // Accumulators.
  let shouldKeep = 0, falseExcl = 0;
  let goldTotal = 0, recall50 = 0, recall20 = 0;
  let p10Num = 0, p10Den = 0;
  let critTotal = 0, critUnknown = 0;
  let exclTotal = 0, exclWithEvidence = 0;
  const perProfile: string[] = [];

  for (const profile of profiles) {
    const facts = normalizePatientProfile(profile);
    const cand = trials.filter((t) => isCandidate(t.trial, facts));
    const out = await runLayeredPilot(cand, facts, { llm: false });
    const ranked = out.results.map((r) => r.nct_id);
    const excludedSet = new Set(out.removed.map((r) => r.nct_id));
    const goldNcts = new Set(labels.filter((l) => l.profile_id === profile.profile_id && l.gold_match).map((l) => l.nct_id));

    // unknown-data rate + explanation completeness.
    for (const r of out.results) {
      critTotal += r.matched_criteria.length + r.open_criteria.length;
      critUnknown += r.open_criteria.filter((o) => o.status === "unknown_patient_data").length;
    }
    for (const ex of out.removed) {
      exclTotal++;
      if (ex.reasons.length > 0 && /\S+:\s*\S+/.test(ex.reasons[0])) exclWithEvidence++;
    }

    // Label-driven metrics.
    let pFalse = 0, pKeep = 0, pGold = goldNcts.size, pR50 = 0, pR20 = 0;
    for (const l of labels.filter((e) => e.profile_id === profile.profile_id)) {
      if (l.label !== "non_match") {
        shouldKeep++; pKeep++;
        if (excludedSet.has(l.nct_id)) { falseExcl++; pFalse++; }
      }
      if (l.gold_match) {
        goldTotal++;
        if (ranked.slice(0, 50).includes(l.nct_id)) { recall50++; pR50++; }
        if (ranked.slice(0, 20).includes(l.nct_id)) { recall20++; pR20++; }
      }
    }
    if (pGold > 0) {
      p10Den += 10;
      p10Num += ranked.slice(0, 10).filter((n) => goldNcts.has(n)).length;
    }
    perProfile.push(`| ${profile.label} | ${cand.length} | ${out.stats.trials_retained} | ${pKeep} | ${pFalse} | ${pGold} | ${pR50}/${pR20} |`);
  }

  // Dashboard.
  const md: string[] = [];
  md.push(`# Matcher Validation Dashboard`, "");
  md.push(`Corpus: ${trials.length} trials · Patients: ${profiles.length} · Labeled rows: **${labels.length}**`, "");
  md.push(`## System-level metrics (95% Wilson CI)`, "");
  md.push(`| Metric | Value | Target |`, `|---|---|---|`);
  md.push(`| **False hard-exclusion rate** | ${pctCI(falseExcl, shouldKeep)} | **0%** (highest priority) |`);
  md.push(`| Recall@50 | ${pctCI(recall50, goldTotal)} | >95% |`);
  md.push(`| Recall@20 | ${pctCI(recall20, goldTotal)} | >90% |`);
  md.push(`| Precision@10 | ${pctCI(p10Num, p10Den)} | improves over baseline |`);
  md.push(`| Unknown-data rate | ${pctCI(critUnknown, critTotal)} | decreases as intake improves |`);
  md.push(`| Explanation completeness | ${pctCI(exclWithEvidence, exclTotal)} | 100% (exclusions cite criterion + source) |`);
  md.push("", `## Per patient`, "");
  md.push(`| Patient | Candidates | Kept | should-keep labeled | false-excl | gold | recall@50/@20 |`, `|---|---|---|---|---|---|---|`);
  md.push(...perProfile);
  md.push("", `> Ships with 0 validation labels — populate evals/fixtures/layered-validation.json (or the validation_labels table) to activate recall/precision. False-exclusion is the safety-critical metric and is watched above all.`);
  writeFileSync(resolve(process.cwd(), "evals/reports/validation-dashboard.md"), md.join("\n"));

  console.log(`Validation dashboard → evals/reports/validation-dashboard.md`);
  console.log(`  false hard-exclusion : ${pctCI(falseExcl, shouldKeep)}`);
  console.log(`  recall@50 / @20      : ${pctCI(recall50, goldTotal)} / ${pctCI(recall20, goldTotal)}`);
  console.log(`  precision@10         : ${pctCI(p10Num, p10Den)}`);
  console.log(`  unknown-data rate    : ${pctCI(critUnknown, critTotal)}`);
  console.log(`  explanation complete : ${pctCI(exclWithEvidence, exclTotal)}`);
  if (labels.length === 0) console.log(`\n  (0 labels — recall/precision/false-exclusion activate once you label trials.)`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
