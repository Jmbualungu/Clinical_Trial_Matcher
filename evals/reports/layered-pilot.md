# Layered Trial Matcher v0.2 — Pilot Report

- Trials loaded from public.trials: **70**
- Live LLM: **yes**
- False hard-exclusion rate: **n/a — 0 labeled rows (see evals/fixtures/layered-validation.json)**

## Headline metrics (per patient profile)

| Profile | Kept/Total | % removed | criteria w/o LLM | routed→LLM (pre-dedup) | canonical (post-dedup) | dedup compression | LLM batches | tokens/trial (layered vs full) | token cut |
|---|---|---|---|---|---|---|---|---|---|
| Common — Hypertension, 62F | 32/32 | 0.0% | 27.6% | 99 | 99 | 0.0% | 7 | 226 vs 689 | 67.3% |
| Cancer — Breast cancer, 48F, HER2-negative | 35/35 | 0.0% | 25.5% | 95 | 95 | 0.0% | 7 | 189 vs 714 | 73.5% |
| Rare — Von Hippel-Lindau, 35M | 36/36 | 0.0% | 26.5% | 29 | 29 | 0.0% | 2 | 57 vs 605 | 90.6% |

> Token figures are estimates (chars/4) of LLM **input** load vs a full-context-per-trial baseline. Dedup-compression and LLM-batch count are the v0.2 proof points (spec §10.1).

## Common — Hypertension, 62F — top potential matches

| NCT | Status | Rank | Title |
|---|---|---|---|
| NCT05963126 | possible_match_missing_info | 0.5 | Modified Urine Fetuin A as a Predictor of Deterioration of R |
| NCT07465549 | possible_match_missing_info | 0.393 | Efficacy and Safety of Cuffless Ambulatory Blood Pressure Mo |
| NCT06518915 | possible_match_missing_info | 0.092 | Baroloop MCT - A Multicenter Trial of Safety and Performance |
| NCT06475781 | possible_match_missing_info | 0 | A Multinational Phase 2, Randomized, Double-Blinded, Placebo |
| NCT06194669 | possible_match_missing_info | 0.4 | Mechanisms of Somatic Mutation and Tumor Initiation in Pre-m |

## Cancer — Breast cancer, 48F, HER2-negative — top potential matches

| NCT | Status | Rank | Title |
|---|---|---|---|
| NCT06993714 | possible_match_missing_info | 0.333 | A Prospective, Multicenter, Controlled Clinical Study of 3D- |
| NCT06643585 | possible_match_missing_info | 0.072 | SURVIVE HERoes - A Randomized Secondary Adjuvant Treatment I |
| NCT04362826 | possible_match_missing_info | 0.076 | A Randomized, Double-blind, Placebo Controlled, Parallel Stu |
| NCT06693024 | possible_match_missing_info | 0 | A Cohort Study of Adjuvant Therapy With Naratinib in HER2 Po |
| NCT07233499 | possible_match_missing_info | 0.121 | Evaluation of the Cardioprotective Effect of Nebivolol on Tr |

## Rare — Von Hippel-Lindau, 35M — top potential matches

| NCT | Status | Rank | Title |
|---|---|---|---|
| NCT03749980 | possible_match_missing_info | 0.833 | MyVHL: Patient Natural History Study |
| NCT05955014 | possible_match_missing_info | 0.5 | Data Collection Protocol for Patients With Von Hippel Lindau |
| NCT02420067 | possible_match_missing_info | 0.438 | An International Collaborative Study: Screening for Endolymp |
| NCT04074135 | possible_match_missing_info | 0.2 | Evaluation of the Natural History and Management of Von Hipp |
| NCT07167329 | possible_match_missing_info | 0.182 | The BELIEVE-VHL Trial: A Real-world Longitudinal Study on Be |
