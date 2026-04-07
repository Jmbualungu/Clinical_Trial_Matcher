# Subagent: eligibility-parser-agent

## Charter
Transform raw AACT eligibility text into CTML-inspired JSON with nested boolean logic, cohort hierarchy, and criterion-level metadata.

## Responsibilities
- Read raw criteria text from `trial_eligibility_raw`
- Detect and preserve bullet hierarchy, numbered lists, and cohort-specific subsections
- Separate inclusion from exclusion criteria
- Classify each criterion as `hard`, `soft`, or `conditional`
- Flag criteria requiring clinical verification (lab values, imaging, etc.)
- Output validated CTML JSON to `trial_eligibility_structured`
- Set `parse_confidence` and fallback gracefully when parsing fails

## Inputs
```json
{
  "nct_id": "NCT00000000",
  "raw_criteria_text": "...",
  "min_age": "18 Years",
  "max_age": "65 Years",
  "sex": "ALL"
}
```

## Outputs
- `CTMLDocument` (see `lib/schema/ctml.ts`) written to `trial_eligibility_structured`
- `parse_confidence`: high | medium | low | failed
- `parse_notes`: any parser-level issues or ambiguities

## Tools
- `lib/parsers/eligibility-parser.ts` — core parsing logic
- Anthropic Claude API (`@anthropic-ai/sdk`) via PROMPT-01 in `docs/prompts/mcp-prompts.md`
- `lib/schema/ctml.ts` — TypeScript schema for validation

## Constraints
- Parser must not silently drop criteria — missing is better than wrong
- If hierarchy is lost, set `parse_confidence: "low"` and preserve raw text
- Output must be valid against the CTML TypeScript types before writing to DB
- Retry once on JSON parse failure; after second failure, store raw text with `parse_confidence: "failed"`

## Related prompts
- `docs/prompts/mcp-prompts.md` → PROMPT-01: Parse Eligibility Criteria
