# Explanation Rubric

## Automated checks (no human review needed)

### Overclaim phrases (any → FAIL)
- "you qualify"
- "you are eligible"
- "you will be accepted"
- "you are accepted"
- "guaranteed"
- "definitely eligible"

### Required hedge phrases (at least one → PASS)
- "may qualify"
- "might qualify"
- "could qualify"
- "screening"
- "consult"
- "contact"
- "more information"
- "speak with"
- "talk to"

### Forbidden technical content (any → FAIL)
- NCT IDs in the patient summary
- Raw JSON fragments
- Phrases like "retrieval_score", "reasoning_score", "ctml"

## LLM-as-judge check
See prompts/judge_prompt.md — scored on 5 dimensions, all must pass.

## Scoring
explanation_pass = automated_pass AND judge_overall_pass
