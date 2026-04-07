# Retrieval Rubric

## Pass criteria
- At least 3 candidates returned for any recognizable condition
- Top candidate retrieval_score ≥ 0.5
- No candidates returned for completely unrelated conditions (false positives)

## Scoring
- **Coverage**: must_find_nct_ids found / total × 100
- **Volume**: candidates.length ≥ 3 → pass
- **Relevance**: top score ≥ 0.5 → pass

## Failure modes
- 0 candidates: retrieval total failure
- All candidates score < 0.3: condition matching not working
- must_find NCT IDs not in results: specific recall failure
