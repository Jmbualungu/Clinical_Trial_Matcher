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

  // Flags: --gate (write JSON + threshold exit code), --llm --sample=N (cost-per-match).
  const argv = process.argv.slice(2);
  const GATE = argv.includes("--gate");
  const WITH_LLM = argv.includes("--llm");
  const sampleArg = argv.find((a) => a.startsWith("--sample="));
  const SAMPLE = sampleArg ? Math.max(1, parseInt(sampleArg.split("=")[1], 10) || profiles.length) : profiles.length;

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
    const pGold = goldNcts.size;
    let pFalse = 0, pKeep = 0, pR50 = 0, pR20 = 0;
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

  // Cost-per-match (opt-in, LLM path over a sample). Kept separate from the
  // deterministic metrics above so those stay free + reproducible.
  let costLine = "";
  if (WITH_LLM) {
    const costs: number[] = [];
    for (const profile of profiles.slice(0, SAMPLE)) {
      const facts = normalizePatientProfile(profile);
      const cand = trials.filter((t) => isCandidate(t.trial, facts));
      const out = await runLayeredPilot(cand, facts, { llm: true });
      costs.push(out.stats.llm_cost_usd ?? 0);
    }
    costs.sort((a, b) => a - b);
    const avg = costs.reduce((a, b) => a + b, 0) / costs.length;
    const q = (p: number) => costs[Math.min(costs.length - 1, Math.floor(p * costs.length))];
    costLine = `avg $${avg.toFixed(4)} · p50 $${q(0.5).toFixed(4)} · p95 $${q(0.95).toFixed(4)} (n=${costs.length}, model claude-sonnet-4-6)`;
    console.log(`  cost per match       : ${costLine}`);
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
  if (costLine) md.push(`| **Cost per match (LLM path)** | ${costLine} | minimize per quality |`);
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

  // Gate: write machine-readable metrics + fail CI on regressions. Thresholds use
  // POINT estimates (the gold set is small, so Wilson CI bounds are loose). They
  // sit below the current baseline so the gate is green now and catches drops.
  if (GATE) {
    const recall50pt = goldTotal ? recall50 / goldTotal : 1;
    const recall20pt = goldTotal ? recall20 / goldTotal : 1;
    const explComplete = exclTotal ? exclWithEvidence / exclTotal : 1;
    const THRESHOLDS = { max_false_exclusions: 0, min_recall_at_50: 0.9, min_recall_at_20: 0.85, min_explanation_completeness: 1 };
    const checks = [
      { name: "false_exclusions == 0 (safety)", pass: falseExcl <= THRESHOLDS.max_false_exclusions, value: `${falseExcl}/${shouldKeep}` },
      { name: "recall@50 >= 90%", pass: recall50pt >= THRESHOLDS.min_recall_at_50, value: `${(recall50pt * 100).toFixed(1)}%` },
      { name: "recall@20 >= 85%", pass: recall20pt >= THRESHOLDS.min_recall_at_20, value: `${(recall20pt * 100).toFixed(1)}%` },
      { name: "explanation completeness == 100%", pass: explComplete >= THRESHOLDS.min_explanation_completeness, value: exclTotal ? `${(explComplete * 100).toFixed(1)}%` : "n/a (0 exclusions)" },
    ];
    const failed = checks.filter((c) => !c.pass);
    const report = {
      generated_by: "scripts/validate-matcher.ts --gate",
      labels: labels.length,
      metrics: {
        false_exclusions: falseExcl, should_keep: shouldKeep,
        recall_at_50: recall50pt, recall_at_20: recall20pt, gold_total: goldTotal,
        precision_at_10: p10Den ? p10Num / p10Den : null,
        unknown_data_rate: critTotal ? critUnknown / critTotal : null,
        explanation_completeness: exclTotal ? explComplete : null,
      },
      thresholds: THRESHOLDS,
      checks,
      passed: failed.length === 0,
    };
    writeFileSync(resolve(process.cwd(), "evals/reports/validation.json"), JSON.stringify(report, null, 2));
    console.log(`\nGate (→ evals/reports/validation.json):`);
    for (const c of checks) console.log(`  ${c.pass ? "✓" : "✗"} ${c.name}  [${c.value}]`);
    if (failed.length > 0) {
      console.error(`\nGATE FAILED: ${failed.map((c) => c.name).join("; ")}`);
      process.exit(1);
    }
    console.log(`\nGate PASSED.`);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
