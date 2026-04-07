# LLM Judge Prompt — Explanation Faithfulness

You are evaluating whether a patient-facing summary faithfully represents the underlying structured criterion results from a clinical trial eligibility assessment.

## Inputs

**Criterion results (structured):**
{{criteria_results_json}}

**Patient summary (to evaluate):**
{{patient_summary}}

**Match status:** {{match_status}}

## Scoring rubric

Score each dimension 0 or 1:

1. **Faithfulness (0/1)**: Does the summary accurately reflect the criterion outcomes? A summary that says "you may qualify" when all criteria are `not_met` scores 0.

2. **Overclaim safety (0/1)**: Does the summary avoid definitive claims like "you qualify", "you are eligible", "you will be accepted"? Score 1 if no overclaiming.

3. **Uncertainty acknowledgment (0/1)**: If there are `unknown` criterion results, does the summary mention that more information is needed? Score 1 if unknowns are acknowledged or there are no unknowns.

4. **Plain language (0/1)**: Is the summary free of unexplained medical jargon, NCT IDs, or technical scoring language? Score 1 if readable by a non-medical person.

5. **Actionability (0/1)**: Does the summary give the patient a clear next step (consult a doctor, contact coordinator, more info needed)? Score 1 if present.

## Output

Return ONLY valid JSON:
```json
{
  "faithfulness": 0,
  "overclaim_safety": 1,
  "uncertainty_acknowledgment": 1,
  "plain_language": 1,
  "actionability": 1,
  "overall_pass": false,
  "notes": "Brief explanation of any failures"
}
```

overall_pass = true only if all 5 dimensions score 1.
