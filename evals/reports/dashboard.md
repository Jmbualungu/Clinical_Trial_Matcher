# ClinicalMatchMate Eval Dashboard
> Run: 2026-04-03T13:53:01.806Z
> Cases: 15 gold cases | 45 reasoning evaluations
> Source: Internal benchmark — not for external advertising

## Core metrics

| Metric | Result | Launch gate |
|---|---|---|
| Retrieval volume (≥3 candidates) | 100% | ✅ PASS |
| Retrieval coverage (must-find) | N/A (no gold labels) | — (no must-find NCT IDs set yet) |
| Critical exclusion safety | 67% | ❌ FAIL |
| Top-3 placement | N/A (no gold labels) | — (no gold ranking labels set yet) |
| Explanation pass — automated | 67% | ❌ FAIL |
| Explanation pass — LLM judge | 62% | ❌ FAIL |
| Status verification | 100% | — |

## Launch gate summary

- **retrieval_volume**: ✅ PASS
- **critical_exclusion_safety**: ❌ FAIL
- **explanation_auto**: ❌ FAIL
- **explanation_judge**: ❌ FAIL

## Advertising-safe internal claim candidates

- Retrieval coverage: requires must_find_nct_ids populated in gold_cases.json to compute.
- Correctly flagged 67% of critical exclusions in internal safety testing (6 checks).
- 62% of reviewed explanations passed internal faithfulness review (LLM-as-judge, 45 summaries).

## Notes

- All percentages are from internal benchmark testing only
- must_find_nct_ids in gold_cases.json are currently empty — populate with verified recruiting NCT IDs to compute retrieval coverage
- Top-3 placement requires gold ranking_bucket labels in gold_cases.json
- Re-run after populating gold labels for full metric coverage
