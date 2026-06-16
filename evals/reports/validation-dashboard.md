# Matcher Validation Dashboard

Corpus: 70 trials · Patients: 3 · Labeled rows: **210**

## System-level metrics (95% Wilson CI)

| Metric | Value | Target |
|---|---|---|
| **False hard-exclusion rate** | 0.0% [0.0–12.9] (0/26) | **0%** (highest priority) |
| Recall@50 | 100.0% [86.2–100.0] (24/24) | >95% |
| Recall@20 | 79.2% [59.5–90.8] (19/24) | >90% |
| Precision@10 | 53.3% [36.1–69.8] (16/30) | improves over baseline |
| Unknown-data rate | 12.4% [11.1–13.7] (295/2386) | decreases as intake improves |
| Explanation completeness | n/a (0 labeled) | 100% (exclusions cite criterion + source) |
| **Cost per match (LLM path)** | avg $0.3753 · p50 $0.3753 · p95 $0.3753 (n=1, model claude-sonnet-4-6) | minimize per quality |

## Per patient

| Patient | Candidates | Kept | should-keep labeled | false-excl | gold | recall@50/@20 |
|---|---|---|---|---|---|---|
| Common — Hypertension, 62F | 32 | 32 | 4 | 0 | 4 | 4/3 |
| Cancer — Breast cancer, 48F, HER2-negative | 35 | 35 | 5 | 0 | 5 | 5/5 |
| Rare — Von Hippel-Lindau, 35M | 36 | 36 | 17 | 0 | 15 | 15/11 |

> Ships with 0 validation labels — populate evals/fixtures/layered-validation.json (or the validation_labels table) to activate recall/precision. False-exclusion is the safety-critical metric and is watched above all.