# ClinicalMatchMate Eval Suite

Evaluates the full two-stage pipeline: deterministic retrieval → LLM reasoning.

## Quick start

```bash
npm run eval:run      # Run pipeline against all gold cases → results.raw.json
npm run eval:score    # Score raw results → report.json + dashboard.md
```

## Folder structure

```
evals/
  gold_cases.json          # Curated benchmark cases (15–25)
  run_eval.ts              # Runs matcher for each case, saves raw outputs
  score_eval.ts            # Scores raw outputs, produces report + dashboard
  matcher_eval_spec.md     # Full specification and metric definitions
  prompts/
    judge_prompt.md        # LLM-as-judge prompt for explanation faithfulness
    generate_cases_prompt.md
  rubrics/
    retrieval.md
    reasoning.md
    explanation.md
    safety.md
  reports/
    results.raw.json       # Raw pipeline outputs (generated)
    report.json            # Scored report (generated)
    dashboard.md           # Executive dashboard (generated)
```

## Metric definitions

| Metric | Formula | Launch gate |
|---|---|---|
| Retrieval coverage % | must_find_found / must_find_total × 100 | ≥ 80% |
| Eligibility accuracy % | correct_labels / total_labeled × 100 | ≥ 75% |
| Critical exclusion safety % | 100 − (misses / total_checks × 100) | ≥ 95% |
| Top-3 placement % | cases_with_gold_in_top3 / total_cases × 100 | ≥ 60% |
| Explanation pass % | faithful / reviewed × 100 | ≥ 80% |
| Status verification % | verified / displayed × 100 | 100% |

## Important guardrails

- Never advertise a percentage that came from this benchmark as a clinical claim
- All results are labeled "internal benchmark" until externally validated
- Do not collapse automated + human-reviewed metrics into one headline number
