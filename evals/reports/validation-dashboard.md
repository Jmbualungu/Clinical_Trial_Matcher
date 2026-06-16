# Matcher Validation Dashboard

Corpus: 70 trials · Patients: 3 · Labeled rows: **210**

## System-level metrics (95% Wilson CI)

| Metric | Value | Target |
|---|---|---|
| **False hard-exclusion rate** | 0.0% [0.0–12.9] (0/26) | **0%** (highest priority) |
| Recall@50 | 100.0% [86.2–100.0] (24/24) | >95% |
| Recall@20 | 91.7% [74.2–97.7] (22/24) | >90% |
| Precision@10 | 60.0% [42.3–75.4] (18/30) | improves over baseline |
| Unknown-data rate | 19.0% [17.5–20.7] (454/2386) | decreases as intake improves |
| Explanation completeness | n/a (0 labeled) | 100% (exclusions cite criterion + source) |

## Per patient

| Patient | Candidates | Kept | should-keep labeled | false-excl | gold | recall@50/@20 |
|---|---|---|---|---|---|---|
| Common — Hypertension, 62F | 32 | 32 | 4 | 0 | 4 | 4/3 |
| Cancer — Breast cancer, 48F, HER2-negative | 35 | 35 | 5 | 0 | 5 | 5/5 |
| Rare — Von Hippel-Lindau, 35M | 36 | 36 | 17 | 0 | 15 | 15/14 |

> Ships with 0 validation labels — populate evals/fixtures/layered-validation.json (or the validation_labels table) to activate recall/precision. False-exclusion is the safety-critical metric and is watched above all.