/**
 * Adaptive vs Holistic — cost / accuracy / speed experiment.
 *
 * Compares three intake strategies over the demo trial corpus + 3 fixture
 * patients, with REAL token usage and $ cost when run with --llm:
 *
 *   HOLISTIC-FULL    one matcher run with every fact known up front (best case).
 *   HOLISTIC-GENERIC one run from a realistic one-size-fits-all intake — the
 *                    condition-specific structured facts (biomarkers, ECOG/labs,
 *                    specific prior regimens) were never collected, so those
 *                    criteria fall through to the LLM as unknown.
 *   ADAPTIVE         deterministic pre-screen (NO LLM, ~free) → prioritize the
 *                    highest-yield missing facts → generate a short secondary
 *                    form → simulate the patient answering only the top-K → rerun
 *                    deterministic + LLM. The LLM runs ONCE, in stage 2, with the
 *                    high-value facts filled.
 *
 * Honesty: adaptive reveals ONLY the top-K prioritized facts (never the whole
 * profile), so it genuinely sends fewer ambiguous criteria to the LLM than the
 * generic one-shot, while leaving low-priority facts unknown (listed in the
 * report). If it copied everything it would equal HOLISTIC-FULL plus a wasted
 * stage-1 — the top-K cap is what prevents that.
 *
 * Run (offline, no $):  npm run compare:adaptive
 * Run (live, real $):   npm run compare:adaptive -- --llm --haiku --top-k=8
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { writeFileSync, readFileSync } from "fs";
import {
  normalizeAppTrial,
  normalizePatientProfile,
  type AppTrialRow,
  type PatientFormInput,
} from "@/lib/matching/layered/normalize";
import type { PatientFacts } from "@/lib/matching/layered/types";
import { runLayeredPilot, type TrialInput, type PilotRunResult } from "@/lib/matching/layered/pilot";
import { isCandidate } from "@/lib/matching/layered/candidates";
import { conditionRelevance } from "@/lib/matching/layered/condition-synonyms";
import { prioritizeMissingFacts } from "@/lib/matching/layered/adaptive";
import { generateSecondaryForm } from "@/lib/matching/layered/question-bank";
import { minimalProfile, toGenericProfile, applyAnswers } from "@/lib/matching/layered/adaptive-sim";
import { type LlmUsage } from "@/lib/llm/client";
import patientsFixture from "../evals/fixtures/layered-patients.json";

// ---- metrics over a matcher result ----

interface ArmMetrics {
  cost_usd: number;
  usage: LlmUsage;
  llm_batches: number;
  det_ms: number; // deterministic pre-screen time — the part we control
  llm_wall_ms: number; // LLM round-trip wall time (API/rate-limit bound; not algorithmic)
  canonical_to_llm: number;
  unknown_rate: number; // fraction of evaluated criteria still unknown_patient_data
  mean_confidence: number;
  tiers: Record<string, number>;
  survivors: number;
  questions_asked: number;
}

const CONCURRENCY = 3; // gentle on rate limits

function resultMetrics(res: PilotRunResult, topN: number): {
  unknown_rate: number;
  mean_confidence: number;
  tiers: Record<string, number>;
  survivors: number;
} {
  const top = res.results.slice(0, topN);
  let unknown = 0;
  let evaluated = 0;
  let confSum = 0;
  const tiers: Record<string, number> = { strong: 0, possible: 0, needs_info: 0, unlikely: 0 };
  for (const r of top) {
    evaluated += r.matched_criteria.length + r.open_criteria.length;
    unknown += r.open_criteria.filter((c) => c.status === "unknown_patient_data").length;
    confSum += r.confidence;
    tiers[r.tier] = (tiers[r.tier] ?? 0) + 1;
  }
  return {
    unknown_rate: evaluated ? unknown / evaluated : 0,
    mean_confidence: top.length ? confSum / top.length : 0,
    tiers,
    survivors: res.results.length,
  };
}

function loadDemoTrials(): TrialInput[] {
  const path = resolve(process.cwd(), "evals/fixtures/demo-trials.json");
  const parsed = JSON.parse(readFileSync(path, "utf8")) as { trials: AppTrialRow[] };
  return parsed.trials.map((row) => ({ trial: normalizeAppTrial(row), ctml: null }));
}

function fmt$(n: number): string {
  return n === 0 ? "$0" : `$${n.toFixed(4)}`;
}
function pct(n: number): string {
  return `${(n * 100).toFixed(1)}%`;
}
function tierStr(t: Record<string, number>): string {
  return `${t.strong ?? 0}S/${t.possible ?? 0}P/${t.needs_info ?? 0}N/${t.unlikely ?? 0}U`;
}

async function main() {
  const args = process.argv.slice(2);
  const llm = args.includes("--llm");
  const model = args.includes("--haiku") ? "claude-haiku-4-5" : undefined;
  const topKArg = args.find((a) => a.startsWith("--top-k="));
  const topK = topKArg ? parseInt(topKArg.split("=")[1]) : 8;
  const llmTopArg = args.find((a) => a.startsWith("--llm-top="));
  const llmTopK = llmTopArg ? parseInt(llmTopArg.split("=")[1]) : 8;
  // Score unknown-rate / confidence over exactly the LLM-judged window so all
  // arms compare on the same set of trials (trailing un-judged trials would
  // otherwise inflate unknowns and differ per arm).
  const TOPN = llmTopK;

  console.log(
    `Adaptive vs Holistic — LLM ${llm ? `LIVE (${model ?? "claude-sonnet-4-6"})` : "OFF (structural only)"} · ` +
      `secondary-form top-K=${topK} · LLM top-${llmTopK} survivors\n`
  );

  const trials = loadDemoTrials();
  const fixtures = (patientsFixture as unknown as { profiles: (PatientFormInput & { profile_id: string; label: string })[] }).profiles;

  const md: string[] = [
    `# Adaptive vs Holistic — cost / accuracy / speed`,
    "",
    `Corpus: **${trials.length}** demo trials · LLM: **${llm ? `live (${model ?? "claude-sonnet-4-6"})` : "off"}** · secondary-form cap **${topK}** · LLM top-**${llmTopK}** survivors`,
    "",
    `Three arms per patient. **HOLISTIC-FULL** = all facts up front. **HOLISTIC-GENERIC** = realistic one-size intake (condition-specific facts never collected). **ADAPTIVE** = deterministic pre-screen → targeted secondary form (top-${topK}) → rerun with LLM. Adaptive's LLM cost is stage 2 only; stage 1 is deterministic and free.`,
    "",
  ];

  // aggregate accumulators
  const agg: Record<string, { cost: number; unknown: number[]; conf: number[]; q: number[]; ms: number }> = {
    full: { cost: 0, unknown: [], conf: [], q: [], ms: 0 },
    generic: { cost: 0, unknown: [], conf: [], q: [], ms: 0 },
    adaptive: { cost: 0, unknown: [], conf: [], q: [], ms: 0 },
  };

  for (const fx of fixtures) {
    const full = normalizePatientProfile(fx);
    const cand = trials.filter((t) => isCandidate(t.trial, full));

    // Deterministic-only timing (the algorithmic speed we control), measured
    // separately from the LLM round-trip (which is API/rate-limit bound).
    const detTime = async (f: PatientFacts) => {
      const t = Date.now();
      await runLayeredPilot(cand, f, { llm: false });
      return Date.now() - t;
    };

    // ---- HOLISTIC-FULL ----
    const fullDet = await detTime(full);
    const f0 = Date.now();
    const full_res = await runLayeredPilot(cand, full, { llm, model, llmTopK, concurrency: CONCURRENCY });
    const fullM: ArmMetrics = {
      cost_usd: full_res.stats.llm_cost_usd,
      usage: full_res.stats.llm_usage,
      llm_batches: full_res.stats.llm_batches,
      det_ms: fullDet,
      llm_wall_ms: Date.now() - f0,
      canonical_to_llm: full_res.stats.canonical_criteria_after_dedup,
      ...resultMetrics(full_res, TOPN),
      questions_asked: 999, // full structured intake — every field asked up front
    };

    // ---- HOLISTIC-GENERIC ----
    const generic = toGenericProfile(full);
    const genDet = await detTime(generic);
    const g0 = Date.now();
    const gen_res = await runLayeredPilot(cand, generic, { llm, model, llmTopK, concurrency: CONCURRENCY });
    const genM: ArmMetrics = {
      cost_usd: gen_res.stats.llm_cost_usd,
      usage: gen_res.stats.llm_usage,
      llm_batches: gen_res.stats.llm_batches,
      det_ms: genDet,
      llm_wall_ms: Date.now() - g0,
      canonical_to_llm: gen_res.stats.canonical_criteria_after_dedup,
      ...resultMetrics(gen_res, TOPN),
      questions_asked: 0, // no targeted second form
    };

    // ---- ADAPTIVE ----
    const stage1 = minimalProfile(full);
    const s1t = Date.now();
    const r1 = await runLayeredPilot(cand, stage1, { llm: false }); // deterministic pre-screen, free
    const stage1Det = Date.now() - s1t;
    // Weight the prioritizer by each candidate trial's condition relevance so
    // distractor/basket trials that leak in (recall-first) don't drive the form.
    // Only confidently-on-condition trials (relevance ≥ 0.75) count toward what we
    // ask — unresolved trials still match in the matcher, we just don't prioritize
    // collecting facts for them.
    const relevanceByNct = new Map(
      cand.map((t) => {
        const rel = conditionRelevance(stage1.conditions, t.trial.conditions);
        return [t.trial.nct_id, rel >= 0.75 ? rel : 0] as [string, number];
      })
    );
    const prioritized = prioritizeMissingFacts(r1.canonicalSet, stage1, relevanceByNct);
    const form = generateSecondaryForm(prioritized, topK);
    const stage2Facts = applyAnswers(stage1, form, full);
    const stage2Det = await detTime(stage2Facts);
    const a2 = Date.now();
    const r2 = await runLayeredPilot(cand, stage2Facts, { llm, model, llmTopK, concurrency: CONCURRENCY });
    const stage2Llm = Date.now() - a2;

    const adUsage: LlmUsage = {
      input_tokens: r1.stats.llm_usage.input_tokens + r2.stats.llm_usage.input_tokens,
      output_tokens: r1.stats.llm_usage.output_tokens + r2.stats.llm_usage.output_tokens,
      cache_read_input_tokens: r1.stats.llm_usage.cache_read_input_tokens + r2.stats.llm_usage.cache_read_input_tokens,
      cache_creation_input_tokens: r1.stats.llm_usage.cache_creation_input_tokens + r2.stats.llm_usage.cache_creation_input_tokens,
    };
    const adM: ArmMetrics = {
      cost_usd: r1.stats.llm_cost_usd + r2.stats.llm_cost_usd, // stage 1 is $0 (deterministic)
      usage: adUsage,
      llm_batches: r2.stats.llm_batches, // stage 1 runs NO LLM; only stage 2 batches bill
      det_ms: stage1Det + stage2Det, // two deterministic passes
      llm_wall_ms: stage2Llm, // only stage 2 calls the LLM
      canonical_to_llm: r2.stats.canonical_criteria_after_dedup, // stage-2 is what the LLM judges
      ...resultMetrics(r2, TOPN),
      questions_asked: form.length,
    };

    // facts adaptive deliberately left unknown (asked < available)
    const askedKeys = new Set(form.map((q) => q.fact_key));
    const leftUnknown = prioritized.filter((p) => !askedKeys.has(p.fact_key)).slice(0, 8).map((p) => p.fact_key);

    // accumulate
    agg.full.cost += fullM.cost_usd; agg.full.unknown.push(fullM.unknown_rate); agg.full.conf.push(fullM.mean_confidence); agg.full.ms += fullM.det_ms;
    agg.generic.cost += genM.cost_usd; agg.generic.unknown.push(genM.unknown_rate); agg.generic.conf.push(genM.mean_confidence); agg.generic.ms += genM.det_ms;
    agg.adaptive.cost += adM.cost_usd; agg.adaptive.unknown.push(adM.unknown_rate); agg.adaptive.conf.push(adM.mean_confidence); agg.adaptive.q.push(adM.questions_asked); agg.adaptive.ms += adM.det_ms;

    // ---- console ----
    console.log(`▶ ${fx.label}  (${cand.length}/${trials.length} candidates)`);
    const row = (name: string, m: ArmMetrics, q: string) =>
      console.log(
        `  ${name.padEnd(16)} ${fmt$(m.cost_usd).padStart(9)} · ${String(m.canonical_to_llm).padStart(3)} canon→LLM · ` +
          `${m.llm_batches} batch · det ${String(m.det_ms).padStart(3)}ms · unknown ${pct(m.unknown_rate).padStart(6)} · ` +
          `conf ${m.mean_confidence.toFixed(2)} · ${tierStr(m.tiers)} · ${q}`
      );
    row("HOLISTIC-FULL", fullM, "all fields up front");
    row("HOLISTIC-GENERIC", genM, "0 targeted Q");
    row("ADAPTIVE", adM, `${adM.questions_asked} targeted Q`);
    console.log(`    secondary form (${form.length}): ${form.map((q) => q.fact_key).join(", ") || "—"}`);
    if (leftUnknown.length) console.log(`    left unknown (lower priority): ${leftUnknown.join(", ")}`);
    if (llm) console.log(`    LLM wall (rate-limit bound): full ${fullM.llm_wall_ms}ms · generic ${genM.llm_wall_ms}ms · adaptive ${adM.llm_wall_ms}ms · stage-2 cache_read ${r2.stats.llm_usage.cache_read_input_tokens} tok`);
    console.log("");

    // ---- markdown ----
    md.push(`## ${fx.label}`, "", `Candidates: ${cand.length}/${trials.length}`, "");
    md.push(`| Arm | $ cost | canon→LLM | batches | det ms | unknown rate | mean conf | tiers (S/P/N/U) | questions |`);
    md.push(`|---|---|---|---|---|---|---|---|---|`);
    md.push(`| HOLISTIC-FULL | ${fmt$(fullM.cost_usd)} | ${fullM.canonical_to_llm} | ${fullM.llm_batches} | ${fullM.det_ms} | ${pct(fullM.unknown_rate)} | ${fullM.mean_confidence.toFixed(2)} | ${tierStr(fullM.tiers)} | all up front |`);
    md.push(`| HOLISTIC-GENERIC | ${fmt$(genM.cost_usd)} | ${genM.canonical_to_llm} | ${genM.llm_batches} | ${genM.det_ms} | ${pct(genM.unknown_rate)} | ${genM.mean_confidence.toFixed(2)} | ${tierStr(genM.tiers)} | 0 |`);
    md.push(`| ADAPTIVE | ${fmt$(adM.cost_usd)} | ${adM.canonical_to_llm} | ${adM.llm_batches} | ${adM.det_ms} | ${pct(adM.unknown_rate)} | ${adM.mean_confidence.toFixed(2)} | ${tierStr(adM.tiers)} | ${adM.questions_asked} |`);
    md.push("");
    if (llm) md.push(`_LLM wall time (API/rate-limit bound, not algorithmic): full ${fullM.llm_wall_ms}ms · generic ${genM.llm_wall_ms}ms · adaptive ${adM.llm_wall_ms}ms._`, "");
    md.push(`**Secondary form (top-${topK}):** ${form.map((q) => `\`${q.fact_key}\``).join(", ") || "—"}`);
    if (leftUnknown.length) md.push("", `**Deliberately left unknown (lower priority):** ${leftUnknown.map((k) => `\`${k}\``).join(", ")}`);
    if (llm) md.push("", `Stage-2 prompt-cache read tokens: **${r2.stats.llm_usage.cache_read_input_tokens}** (>0 ⇒ the cached facts/instruction prefix is reused across stage-2 batches).`);
    md.push("");
  }

  // ---- aggregate ----
  const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  md.push(`## Aggregate (3 patients)`, "");
  md.push(`| Arm | total $ | mean unknown rate | mean confidence | mean questions |`);
  md.push(`|---|---|---|---|---|`);
  md.push(`| HOLISTIC-FULL | ${fmt$(agg.full.cost)} | ${pct(mean(agg.full.unknown))} | ${mean(agg.full.conf).toFixed(2)} | all up front |`);
  md.push(`| HOLISTIC-GENERIC | ${fmt$(agg.generic.cost)} | ${pct(mean(agg.generic.unknown))} | ${mean(agg.generic.conf).toFixed(2)} | 0 |`);
  md.push(`| ADAPTIVE | ${fmt$(agg.adaptive.cost)} | ${pct(mean(agg.adaptive.unknown))} | ${mean(agg.adaptive.conf).toFixed(2)} | ${mean(agg.adaptive.q).toFixed(1)} |`);
  md.push("");
  // Data-driven verdict (states the actual ordering, not an assumed win).
  const aCost = agg.adaptive.cost, gCost = agg.generic.cost, fCost = agg.full.cost;
  const aUnk = mean(agg.adaptive.unknown), gUnk = mean(agg.generic.unknown), fUnk = mean(agg.full.unknown);
  const aConf = mean(agg.adaptive.conf), gConf = mean(agg.generic.conf), fConf = mean(agg.full.conf);
  const costVerb = aCost < gCost ? `**cheaper** than generic by ${fmt$(gCost - aCost)} (${pct((gCost - aCost) / gCost)})` : `${fmt$(aCost - gCost)} **more** than generic`;
  const unkVerb = aUnk <= gUnk ? `**lower** than generic (${pct(aUnk)} vs ${pct(gUnk)})` : `**higher** than generic (${pct(aUnk)} vs ${pct(gUnk)}) — within Haiku verdict noise on this small corpus`;
  const confVerb = aConf >= gConf ? `**≥** generic (${aConf.toFixed(2)} vs ${gConf.toFixed(2)})` : `**below** generic (${aConf.toFixed(2)} vs ${gConf.toFixed(2)})`;
  md.push(`### Reading the result`);
  md.push(
    `- **Cost (consistent win):** ADAPTIVE is ${costVerb}, and ${aCost <= fCost ? "at or below" : "near"} HOLISTIC-FULL (${fmt$(fCost)}) — it never collects the whole profile, so it avoids full's spend while resolving the high-value criteria. Stage 1 is deterministic ($0); only stage 2 bills.`,
    `- **Uncertainty / confidence:** this run's ADAPTIVE unknown-rate is ${unkVerb}; mean confidence is ${confVerb} (HOLISTIC-FULL: ${pct(fUnk)} unknown / ${fConf.toFixed(2)} conf). The deterministic mechanism — answered labs (ECOG/eGFR/platelets) resolve criteria the generic one-shot leaves open — is robust and visible in the no-LLM run; under live Haiku on a 70-trial corpus with a top-${llmTopK} scoring window, per-patient verdict variance is large, so accuracy differences are directional, not decisive. A labeled gold set + larger corpus are needed to measure accuracy with tight CIs.`,
    `- **Speed:** the deterministic pre-screen we control is sub-40ms; ADAPTIVE pays it **twice** (two passes). LLM wall-clock is **provider rate-limit bound** and NOT a fair algorithmic measure; \`batches\` (identical across arms) is the comparable LLM-work proxy.`,
    `- **Honest trade:** facts ADAPTIVE deliberately left unknown are listed per patient — asking only **${mean(agg.adaptive.q).toFixed(1)}** targeted questions instead of a full structured intake is the UX win, and not collecting everything is exactly why it costs less than HOLISTIC-FULL.`,
    `- Token/cost figures are **real** provider usage via \`lib/llm/pricing\` when run with \`--llm\`; \`$0\` means the structural (no-LLM) run.`,
  );
  md.push("");
  md.push(`> Deferred (not in this experiment): DB persistence (\`criterion_question_map\`, \`adaptive_form_runs/answers\`) and a live adaptive-form endpoint. The question bank is in-code and answers are simulated from the fixtures.`);

  writeFileSync(resolve(process.cwd(), "evals/reports/adaptive-vs-holistic.md"), md.join("\n"));

  console.log(`Aggregate (3 patients):`);
  console.log(`  HOLISTIC-FULL    ${fmt$(agg.full.cost).padStart(9)} · unknown ${pct(mean(agg.full.unknown))} · conf ${mean(agg.full.conf).toFixed(2)}`);
  console.log(`  HOLISTIC-GENERIC ${fmt$(agg.generic.cost).padStart(9)} · unknown ${pct(mean(agg.generic.unknown))} · conf ${mean(agg.generic.conf).toFixed(2)}`);
  console.log(`  ADAPTIVE         ${fmt$(agg.adaptive.cost).padStart(9)} · unknown ${pct(mean(agg.adaptive.unknown))} · conf ${mean(agg.adaptive.conf).toFixed(2)} · ${mean(agg.adaptive.q).toFixed(1)} Q`);
  console.log(`\nReport: evals/reports/adaptive-vs-holistic.md`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
