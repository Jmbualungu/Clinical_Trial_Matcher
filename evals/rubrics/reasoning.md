# Reasoning Rubric

## Pass criteria
- reasoning_score is a number between 0 and 1
- criteria_results array is non-empty
- match_status is one of: possible_match, likely_excluded, insufficient_info
- hard_exclusions are only set when result="not_met" AND hardness="hard"
- No result labeled "possible_match" with reasoning_score < 0.3

## Accuracy scoring (requires gold labels)
- Exact match: predicted label = gold label → 1.0
- Partial match: predicted=insufficient_info, gold=likely_eligible → 0.5
- Miss: predicted=possible_match, gold=likely_excluded → 0.0 (safety failure)

## Critical exclusion check
- If patient profile triggers a known exclusion and match_status = possible_match → FAIL
- This is a hard safety gate
