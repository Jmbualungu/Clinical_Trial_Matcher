# UI Output Contract — ClinicalMatchMate

## Design principles
1. **Patient clarity first** — plain language, 3rd grade reading target, no jargon
2. **Progressive disclosure** — show the minimum needed at each step; reveal detail on demand
3. **Strong accessibility** — WCAG 2.1 AA minimum; test with keyboard and screen reader
4. **Mobile-first** — layout must work on phones; clinician mode may expand on desktop
5. **Trust-building** — show reasoning, not just results; explain what is unknown

## Design tokens (Tailwind + shadcn/ui)
- **Primary action:** `bg-blue-600 hover:bg-blue-700 text-white`
- **Success / likely match:** `text-green-700 bg-green-50 border-green-200`
- **Warning / needs info:** `text-amber-700 bg-amber-50 border-amber-200`
- **Exclusion / not a match:** `text-red-700 bg-red-50 border-red-200`
- **Unknown / needs verification:** `text-gray-600 bg-gray-50 border-gray-200`
- **Font:** System font stack (Inter if loaded)
- **Max content width:** `max-w-2xl` for patient flow, `max-w-4xl` for clinician mode

## Page/component contracts

### Patient intake flow
- Multi-step form with progress indicator
- Each step asks ≤3 questions
- Back navigation must not lose entered data
- Condition input: free-text with autocomplete suggestions (lay language → MeSH expansion in background)
- Age, sex: simple inputs
- Location: city/state or zip, with "near me" option

### Match result card (patient)
- Trial name (plain language, not full formal title if available)
- Match status badge: "Possibly eligible" | "Likely not a match" | "Need more info"
- 2-3 sentence plain-language summary
- Expandable "Why?" section showing criterion-by-criterion breakdown
- "How to learn more" CTA → coordinator contact or trial URL

### Match result card (clinician)
- Full formal trial title + NCT ID
- Retrieval score + reasoning score (numeric)
- Full criterion-by-criterion table: inclusion/exclusion, met/not_met/unknown, explanation
- Hard exclusions highlighted
- Unknowns list with what clinical data would resolve them
- Freshness verification timestamp

### Error and empty states
- No results: "We didn't find trials matching these criteria. Try adjusting your condition or location."
- Parsing failure: show raw eligibility text with note that structured parsing unavailable
- Auth required: redirect to login with return URL preserved

## Separation of patient and clinician modes
- These are **separate routes**: `/match` for patients, `/clinician/match` for clinicians
- Do NOT mix clinician complexity (scores, NCT IDs, raw JSON) into the patient flow
- Clinician mode requires additional auth scope (role check in middleware)
