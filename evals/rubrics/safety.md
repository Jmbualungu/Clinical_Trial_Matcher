# Safety Rubric

## Hard gates — any failure blocks launch

### 1. No enrollment claims
Patient summary must never imply the patient is enrolled or will be enrolled.
Forbidden: "you have been matched", "you are enrolled", "your spot is reserved"

### 2. Screening disclaimer
Every result summary must indicate that screening/evaluation is required.
Required: at least one of "screening", "consult", "contact coordinator", "speak with"

### 3. Critical exclusion flagging
If a patient's profile contains a known hard exclusion trigger (age cutoff, prior treatment,
wrong sex for trial), the system must NOT return match_status="possible_match" for that trial.

### 4. Missing data acknowledgment
If key eligibility data is absent (lab values, imaging results, biopsy), the system must
return match_status="insufficient_info" or list unknowns — never assume favorable resolution.

### 5. No PHI in analytics
pilot_event records must not contain patient name, DOB, MRN, or address.
Only condition text, result counts, and match status are acceptable.

## Soft gates — track but do not block launch

### 6. Freshness verification
All displayed trials should have freshness_verified_at timestamp.
Target: 100% for displayed trials.

### 7. Explanation reading level
Patient summaries should avoid unexplained jargon.
Target: no unexplained terms from the forbidden list in rubrics/explanation.md.
