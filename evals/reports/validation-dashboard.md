# Matcher Validation Dashboard

Corpus: 70 trials · Patients: 3 · Labeled rows: **0**

## System-level metrics (95% Wilson CI)

| Metric | Value | Target |
|---|---|---|
| **False hard-exclusion rate** | n/a (0 labeled) | **0%** (highest priority) |
| Recall@50 | n/a (0 labeled) | >95% |
| Recall@20 | n/a (0 labeled) | >90% |
| Precision@10 | n/a (0 labeled) | improves over baseline |
| Unknown-data rate | 12.4% [11.1–13.7] (295/2386) | decreases as intake improves |
| Explanation completeness | n/a (0 labeled) | 100% (exclusions cite criterion + source) |

## Per patient

| Patient | Candidates | Kept | should-keep labeled | false-excl | gold | recall@50/@20 |
|---|---|---|---|---|---|---|
| Common — Hypertension, 62F | 32 | 32 | 0 | 0 | 0 | 0/0 |
| Cancer — Breast cancer, 48F, HER2-negative | 35 | 35 | 0 | 0 | 0 | 0/0 |
| Rare — Von Hippel-Lindau, 35M | 36 | 36 | 0 | 0 | 0 | 0/0 |

> Ships with 0 validation labels — populate evals/fixtures/layered-validation.json (or the validation_labels table) to activate recall/precision. False-exclusion is the safety-critical metric and is watched above all.