# Matcher Breakdown — mock patients

Corpus: **70** trials · Live LLM: **no**

## Common — Hypertension, 62F

- Kept **32/32** (0 likely, 32 possible); **0** excluded
- Speed: deterministic **17ms** · 32 batch(es)
- Criteria: 36.4% resolved without LLM · 486 routed → 471 canonical

| Rank | Score | Tier | Conf | Relev | Dist | NCT | Title |
|---|---|---|---|---|---|---|---|
| 1 | 51 | needs_info | 0.50 | 1.00 | — | NCT05963126 | Modified Urine Fetuin A as a Predictor of Deterioration of R |
| 2 | 45 | needs_info | 0.63 | 1.00 | — | NCT07465549 | Efficacy and Safety of Cuffless Ambulatory Blood Pressure Mo |
| 3 | 0 | unlikely | 0.44 | 1.00 | — | NCT06518915 | Baroloop MCT - A Multicenter Trial of Safety and Performance |
| 4 | 0 | unlikely | 0.43 | 1.00 | — | NCT06475781 | A Multinational Phase 2, Randomized, Double-Blinded, Placebo |
| 5 | 40 | needs_info | 0.46 | 0.90 | — | NCT06952348 | HYPERtension Reduction Through WALKing Stairs Versus Brisk W |

### NCT05963126 — Modified Urine Fetuin A as a Predictor of Deterioration of Renal Function in Pat
**Needs more information** (score 51) · _This trial may be a possible match, pending more information. Some details would need to be confirmed before eligibility can be assessed._

**Why it may fit:**
  - ✓ Minimum age 18 years
  - ✓ Maximum age 100 years
  - ✓ Trial conditions: Arterial Hypertension
**What's missing:**
  - ? Diabetes mellitus of any type, defined as fasting glucose \>7,0 mmol/l or any g…
**What to ask your care team:**
  - Ask your care team whether "Diabetes mellitus of any type, defined as fasting glucose \>7,0 mmol/l or any g…" applies to you.

<details><summary>criteria detail</summary>

**Met / matched:**
  - ✓ [high] Minimum age 18 years (you: age 62)
  - ✓ [high] Maximum age 100 years (you: age 62)
  - ✓ [high] Trial conditions: Arterial Hypertension (you: condition hypertension)
**Open / to confirm:**
  - ? [requires_llm_review] Arterial hypertension treated by at least one antihypertensive agent
  - ? [unknown_patient_data] Diabetes mellitus of any type, defined as fasting glucose \>7,0 mmol/l or any gl
  - ? [requires_llm_review] Decompensated arterial hypertension defined as office blood pressure \>180/110 m
  - ? [requires_llm_review] Patient with renal replacement therapy

</details>

### NCT07465549 — Efficacy and Safety of Cuffless Ambulatory Blood Pressure Monitoring Device-Guid
**Needs more information** (score 45) · _This trial may be a possible match, pending more information. Some details would need to be confirmed before eligibility can be assessed._

**Why it may fit:**
  - ✓ Minimum age 19 years
  - ✓ Pregnancy/lactation is an exclusion criterion
  - ✓ Trial conditions: Hypertension
  - ✓ Age ≥ 19 years
  - ✓ Atrial fibrillation
**What's missing:**
  - ? Ability and willingness to provide written informed consent and comply with stu…
**What may exclude you:**
  - ✗ Uncontrolled hypertension defined as office systolic blood pressure ≥ 140 mmHg …
**What to ask your care team:**
  - Ask your care team whether "Uncontrolled hypertension defined as office systolic blood pressure ≥ 140 mmHg …" applies to you.
  - Ask your care team whether "Ability and willingness to provide written informed consent and comply with stu…" applies to you.

<details><summary>criteria detail</summary>

**Met / matched:**
  - ✓ [high] Minimum age 19 years (you: age 62)
  - ✓ [high] Pregnancy/lactation is an exclusion criterion (you: pregnant false)
  - ✓ [high] Trial conditions: Hypertension (you: condition hypertension)
  - ✓ [high] Age ≥ 19 years
**Open / to confirm:**
  - ? [not_met] Uncontrolled hypertension defined as office systolic blood pressure ≥ 140 mmHg o
  - ? [unknown_patient_data] Ability and willingness to provide written informed consent and comply with stud
  - ? [requires_llm_review] History of intolerance or contraindication to olmesartan, amlodipine, or hydroch
  - ? [requires_llm_review] Suspected secondary hypertension

</details>

### NCT06518915 — Baroloop MCT - A Multicenter Trial of Safety and Performance of Baroloop
**Unlikely match** (score 0) · _This trial may be a possible match, pending more information. Some details would need to be confirmed before eligibility can be assessed._

**Why it may fit:**
  - ✓ Minimum age 18 years
  - ✓ Pregnancy/lactation is an exclusion criterion
  - ✓ Trial conditions: Hypertension, Resistant to Conventional Therapy
  - ✓ Aged 18 years or older.
  - ✓ Type 1 diabetes mellitus or poorly controlled type 2 diabetes mellitus (HbA1c \…
  - ✓ Cardiac arrythmias (atrial fibrillation, atrial flutter, etc.) that require ant…
**What's missing:**
  - ? Signed informed consent.
  - ? Morbid obesity, defined as Body Mass Index \>40 kg/m2 or arm circumference 46 c…
  - ? Life expectancy of less than 12 months due to other disease.
**What may exclude you:**
  - ✗ Persistent office systolic blood pressure (SBP) ≥ 140 mm Hg and diastolic blood…
  - ✗ Calculated eGFR \< 30 mL/min/1.73m2.
  - ✗ History of bleeding disorders, thrombocytopenia, hemophilia, or significant ane…
**What to ask your care team:**
  - Ask your care team whether "Persistent office systolic blood pressure (SBP) ≥ 140 mm Hg and diastolic blood…" applies to you.
  - Ask your care team whether "Calculated eGFR \< 30 mL/min/1.73m2." applies to you.
  - Ask your care team whether "History of bleeding disorders, thrombocytopenia, hemophilia, or significant ane…" applies to you.
  - Ask your care team whether "Signed informed consent." applies to you.

<details><summary>criteria detail</summary>

**Met / matched:**
  - ✓ [high] Minimum age 18 years (you: age 62)
  - ✓ [high] Pregnancy/lactation is an exclusion criterion (you: pregnant false)
  - ✓ [high] Trial conditions: Hypertension, Resistant to Conventional Therapy (you: condition hypertension)
  - ✓ [high] Aged 18 years or older.
**Open / to confirm:**
  - ? [not_met] Persistent office systolic blood pressure (SBP) ≥ 140 mm Hg and diastolic blood 
  - ? [requires_llm_review] Mean 24-hour systolic ABPM ≥ 130 mm Hg and mean 24 hour diastolic ABPM ≥ 80 mm H
  - ? [requires_llm_review] Stable drug regimen of 3 antihypertensive medicines consisting of a reninangiote
  - ? [requires_llm_review] Willingness and ability to comply with follow-up requirements.

</details>

## Cancer — Breast cancer, 48F, HER2-negative

- Kept **35/35** (0 likely, 35 possible); **0** excluded
- Speed: deterministic **11ms** · 36 batch(es)
- Criteria: 36.6% resolved without LLM · 545 routed → 529 canonical

| Rank | Score | Tier | Conf | Relev | Dist | NCT | Title |
|---|---|---|---|---|---|---|---|
| 1 | 50 | needs_info | 0.58 | 1.00 | — | NCT06993714 | A Prospective, Multicenter, Controlled Clinical Study of 3D- |
| 2 | 44 | needs_info | 0.47 | 1.00 | — | NCT04362826 | A Randomized, Double-blind, Placebo Controlled, Parallel Stu |
| 3 | 36 | unlikely | 0.54 | 1.00 | — | NCT07233499 | Evaluation of the Cardioprotective Effect of Nebivolol on Tr |
| 4 | 36 | unlikely | 0.42 | 1.00 | — | NCT06693024 | A Cohort Study of Adjuvant Therapy With Naratinib in HER2 Po |
| 5 | 19 | unlikely | 0.46 | 1.00 | — | NCT05900206 | A Randomized Trial of Trastuzumab Deruxtecan and Biology-Dri |

### NCT06993714 — A Prospective, Multicenter, Controlled Clinical Study of 3D-printed Biodegradabl
**Needs more information** (score 50) · _This trial may be a possible match, pending more information. Some details would need to be confirmed before eligibility can be assessed._

**Why it may fit:**
  - ✓ Minimum age 18 years
  - ✓ Maximum age 70 years
  - ✓ Eligible sex: female
  - ✓ Pregnancy/lactation is an exclusion criterion
  - ✓ Trial conditions: Breast Cancer
  - ✓ Female patients with newly diagnosed primary breast cancer, aged 18 to 70 years…
**What's missing:**
  - ? Good compliance with the planned treatment, ability to understand the study pro…
  - ? Newly diagnosed stage IV metastatic breast cancer.
**What to ask your care team:**
  - Ask your care team whether "Good compliance with the planned treatment, ability to understand the study pro…" applies to you.
  - Ask your care team whether "Newly diagnosed stage IV metastatic breast cancer." applies to you.

<details><summary>criteria detail</summary>

**Met / matched:**
  - ✓ [high] Minimum age 18 years (you: age 48)
  - ✓ [high] Maximum age 70 years (you: age 48)
  - ✓ [high] Eligible sex: female (you: sex female)
  - ✓ [high] Pregnancy/lactation is an exclusion criterion (you: pregnant false)
**Open / to confirm:**
  - ? [requires_llm_review] Willing to undergo breast-conserving surgery, concurrent silicone prosthesis bre
  - ? [requires_llm_review] Having indications for subcutaneous glandectomy that preserves the nipples and a
  - ? [requires_llm_review] If receiving neoadjuvant chemotherapy, the interval between chemotherapy complet
  - ? [unknown_patient_data] Good compliance with the planned treatment, ability to understand the study proc

</details>

### NCT04362826 — A Randomized, Double-blind, Placebo Controlled, Parallel Study to Investigate Ef
**Needs more information** (score 44) · _This trial may be a possible match, pending more information. Some details would need to be confirmed before eligibility can be assessed._

**Why it may fit:**
  - ✓ Minimum age 18 years
  - ✓ Maximum age 65 years
  - ✓ Eligible sex: female
  - ✓ Pregnancy/lactation is an exclusion criterion
  - ✓ Trial conditions: Breast Cancer
**What's missing:**
  - ? BMI between 18.5 to 29.9 kg/m2
  - ? Participants must have the ability to understand and the willingness to sign a …
  - ? Participants with a known allergy to the test material's active or inactive ing…
**What to ask your care team:**
  - Ask your care team whether "BMI between 18.5 to 29.9 kg/m2" applies to you.
  - Ask your care team whether "Participants must have the ability to understand and the willingness to sign a …" applies to you.
  - Ask your care team whether "Participants with a known allergy to the test material's active or inactive ing…" applies to you.

<details><summary>criteria detail</summary>

**Met / matched:**
  - ✓ [high] Minimum age 18 years (you: age 48)
  - ✓ [high] Maximum age 65 years (you: age 48)
  - ✓ [high] Eligible sex: female (you: sex female)
  - ✓ [high] Pregnancy/lactation is an exclusion criterion (you: pregnant false)
**Open / to confirm:**
  - ? [requires_llm_review] Diagnosis of breast cancer (invasive ductal carcinoma \[IDC\] or Invasive Lobula
  - ? [requires_llm_review] Minimum breast tumor size of 1.0 cm
  - ? [unknown_patient_data] BMI between 18.5 to 29.9 kg/m2
  - ? [requires_llm_review] Agree to abstain from consuming unpasteurized bacteria-fermented foods one week 

</details>

### NCT07233499 — Evaluation of the Cardioprotective Effect of Nebivolol on Trastuzumab-Induced Ca
**Unlikely match** (score 36) · _This trial may be a possible match, pending more information. Some details would need to be confirmed before eligibility can be assessed._

**Why it may fit:**
  - ✓ Minimum age 18 years
  - ✓ Maximum age 65 years
  - ✓ Eligible sex: female
  - ✓ Pregnancy/lactation is an exclusion criterion
  - ✓ Trial conditions: HER2-positive Breast Cancer
  - ✓ Age ≥18 years old.
**What's missing:**
  - ? Patients with hypersensitivity to nebivolol.
**What may exclude you:**
  - ✗ Newly diagnosed with early or locally advanced HER2 positive breast cancer.
**What to ask your care team:**
  - Ask your care team whether "Newly diagnosed with early or locally advanced HER2 positive breast cancer." applies to you.
  - Ask your care team whether "Patients with hypersensitivity to nebivolol." applies to you.

<details><summary>criteria detail</summary>

**Met / matched:**
  - ✓ [high] Minimum age 18 years (you: age 48)
  - ✓ [high] Maximum age 65 years (you: age 48)
  - ✓ [high] Eligible sex: female (you: sex female)
  - ✓ [high] Pregnancy/lactation is an exclusion criterion (you: pregnant false)
**Open / to confirm:**
  - ? [not_met] Newly diagnosed with early or locally advanced HER2 positive breast cancer.
  - ? [requires_llm_review] Normal baseline LVEF (˃50%)
  - ? [requires_llm_review] Planned to receive HER2-directed therapies as newadjuvant or adjuvant.
  - ? [requires_llm_review] Elderly patients( ˃65 years).

</details>

## Rare — Von Hippel-Lindau, 35M

- Kept **36/36** (0 likely, 36 possible); **0** excluded
- Speed: deterministic **9ms** · 32 batch(es)
- Criteria: 36.6% resolved without LLM · 484 routed → 467 canonical

| Rank | Score | Tier | Conf | Relev | Dist | NCT | Title |
|---|---|---|---|---|---|---|---|
| 1 | 65 | possible | 0.68 | 1.00 | — | NCT02420067 | An International Collaborative Study: Screening for Endolymp |
| 2 | 64 | needs_info | 0.63 | 1.00 | — | NCT03749980 | MyVHL: Patient Natural History Study |
| 3 | 59 | needs_info | 0.57 | 1.00 | — | NCT05955014 | Data Collection Protocol for Patients With Von Hippel Lindau |
| 4 | 55 | needs_info | 0.51 | 1.00 | — | NCT07405164 | A Multicenter, Open-label, Phase 3 Extension Study to Evalua |
| 5 | 47 | needs_info | 0.46 | 1.00 | — | NCT04074135 | Evaluation of the Natural History and Management of Von Hipp |

### NCT02420067 — An International Collaborative Study: Screening for Endolymphatic Sac Tumours (E
**May be worth reviewing** (score 65) · _This trial may be a possible match, pending more information. Some details would need to be confirmed before eligibility can be assessed._

**Why it may fit:**
  - ✓ Minimum age 15 years
  - ✓ Trial conditions: Von Hippel-Lindau Disease
  - ✓ A diagnosis of vHL (either a carrier of a VHL mutation or vHL diagnosed by clin…

<details><summary>criteria detail</summary>

**Met / matched:**
  - ✓ [high] Minimum age 15 years (you: age 35)
  - ✓ [high] Trial conditions: Von Hippel-Lindau Disease (you: condition von hippel-lindau disease)
  - ✓ [high] A diagnosis of vHL (either a carrier of a VHL mutation or vHL diagnosed by clini
**Open / to confirm:**
  - ? [requires_llm_review] At least one audiological examination (including an audiogramme) and one MRI exa
  - ? [requires_llm_review] Children under the age of 15 years

</details>

### NCT03749980 — MyVHL: Patient Natural History Study
**Needs more information** (score 64) · _This trial may be a possible match, pending more information. Some details would need to be confirmed before eligibility can be assessed._

**Why it may fit:**
  - ✓ Trial conditions: Von Hippel-Lindau Disease

<details><summary>criteria detail</summary>

**Met / matched:**
  - ✓ [high] Trial conditions: Von Hippel-Lindau Disease (you: condition von hippel-lindau disease)
**Open / to confirm:**
  - ? [requires_llm_review] All patients with von Hippel-Lindau Disease (VHL)

</details>

### NCT05955014 — Data Collection Protocol for Patients With Von Hippel Lindau Disease
**Needs more information** (score 59) · _This trial may be a possible match, pending more information. Some details would need to be confirmed before eligibility can be assessed._

**Why it may fit:**
  - ✓ Minimum age 18 years
  - ✓ Trial conditions: Von Hippel Lindau Disease
**What's missing:**
  - ? Ability to understand and the willingness to sign a written informed consent do…
**What to ask your care team:**
  - Ask your care team whether "Ability to understand and the willingness to sign a written informed consent do…" applies to you.

<details><summary>criteria detail</summary>

**Met / matched:**
  - ✓ [high] Minimum age 18 years (you: age 35)
  - ✓ [high] Trial conditions: Von Hippel Lindau Disease (you: condition von hippel-lindau disease)
**Open / to confirm:**
  - ? [requires_llm_review] Presence of genetic confirmation or clinical criteria consistent with vHL diseas
  - ? [unknown_patient_data] Ability to understand and the willingness to sign a written informed consent doc
  - ? [requires_llm_review] Patients with psychiatric illness/social situations that would limit compliance 

</details>
