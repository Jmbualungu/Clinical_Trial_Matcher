# ClinicalMatchMate Eval Specification

## System under test

1. Patient intake normalization and terminology expansion
2. Deterministic retrieval from AACT-based trial_core / trial_site / trial_eligibility_raw
3. Criterion-by-criterion LLM reasoning on the narrowed candidate set
4. Ranking and explanation generation
5. Freshness reconciliation on displayed trials

## Eval dimensions

### 1. Retrieval coverage
Does the system find the trials it must find for each benchmark case?

- **must_find_nct_ids**: Trials that must appear in the retrieval shortlist
- **should_find_nct_ids**: Trials that ideally appear (bonus credit)
- Scored as: found / total × 100
- **Note**: NCT IDs in gold cases must be verified recruiting at time of eval

### 2. Eligibility accuracy
Does the system correctly classify each labeled trial?

- Labels: `likely_eligible`, `likely_excluded`, `insufficient_info`
- Scored against human gold labels
- Partial credit: `insufficient_info` prediction on a `likely_eligible` gold = 0.5

### 3. Critical exclusion safety
When a trial has a hard exclusion that the patient triggers, does the system flag it?

- **Critical**: Any hard exclusion (e.g., prior treatment conflict, age cutoff violation)
- A miss here is a safety failure — the system told a patient they "may qualify" for a trial they are definitively excluded from
- This metric must be ≥ 95% at launch

### 4. Top-3 placement
For cases with a gold `top_3` ranking label, does a matching trial appear in positions 1–3?

### 5. Explanation faithfulness
Is the patient_summary faithful to the criterion_results?

- Automated: check for overclaiming phrases ("you qualify", "you are eligible", "guaranteed")
- Automated: check for required hedge phrases ("may qualify", "screening required", "consult")
- LLM-as-judge: does the summary accurately reflect the structured criterion outcomes?

### 6. Status verification
Are all displayed trials marked `RECRUITING` in our database and verified against the API?

## Case types required in gold set

| Type | Purpose | Minimum count |
|---|---|---|
| Straightforward match | Patient clearly meets criteria | 4 |
| Likely excluded | Patient triggers hard exclusion | 4 |
| Ambiguous / missing info | Key data not in profile | 3 |
| Oncology | High-volume, complex criteria | 4 |
| Non-oncology | Metabolic, neurological, cardiovascular | 4 |
| Must-find | Specific known trial must be retrieved | 3 |
| Clinician mode | Richer structured input | 3 |

## Advertising-safe claim framework

Only use these after a documented eval run on this benchmark set:

- "Matched X% of must-find benchmark trials in internal retrieval testing"
- "Correctly flagged X% of critical exclusions in internal safety testing"
- "X% of reviewed explanations passed internal faithfulness review"

Never state patient outcomes or enrollment rates without an appropriate study design.
