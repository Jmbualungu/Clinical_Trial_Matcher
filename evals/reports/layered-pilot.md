# Layered Trial Matcher v0.2 — Pilot Report

- Trials loaded from public.trials: **70**
- Live LLM: **no (structural metrics only)**
- False hard-exclusion rate: **n/a — 0 labeled rows (see evals/fixtures/layered-validation.json)**

## Headline metrics (per patient profile)

| Profile | Kept/Total | % removed | criteria w/o LLM | routed→LLM (pre-dedup) | canonical (post-dedup) | dedup compression | LLM batches | tokens/trial (layered vs full) | token cut |
|---|---|---|---|---|---|---|---|---|---|
| Common — Hypertension, 62F | 32/32 | 0.0% | 36.4% | 486 | 471 | 3.1% | 32 | 1028 vs 696 | -47.6% |
| Cancer — Breast cancer, 48F, HER2-negative | 35/35 | 0.0% | 36.6% | 545 | 529 | 2.9% | 36 | 1056 vs 714 | -47.8% |
| Rare — Von Hippel-Lindau, 35M | 36/36 | 0.0% | 36.6% | 484 | 467 | 3.5% | 32 | 883 vs 605 | -45.9% |

> Token figures are estimates (chars/4) of LLM **input** load vs a full-context-per-trial baseline. Dedup-compression and LLM-batch count are the v0.2 proof points (spec §10.1).

## Common — Hypertension, 62F — top potential matches

| NCT | Status | Rank | Title |
|---|---|---|---|
| NCT05963126 | possible_match_missing_info | 0.273 | Modified Urine Fetuin A as a Predictor of Deterioration of R |
| NCT07465549 | possible_match_missing_info | 0.5 | Efficacy and Safety of Cuffless Ambulatory Blood Pressure Mo |
| NCT06518915 | possible_match_missing_info | 0.171 | Baroloop MCT - A Multicenter Trial of Safety and Performance |
| NCT06475781 | possible_match_missing_info | 0.145 | A Multinational Phase 2, Randomized, Double-Blinded, Placebo |
| NCT06952348 | possible_match_missing_info | 0.261 | HYPERtension Reduction Through WALKing Stairs Versus Brisk W |

## Cancer — Breast cancer, 48F, HER2-negative — top potential matches

| NCT | Status | Rank | Title |
|---|---|---|---|
| NCT06993714 | possible_match_missing_info | 0.421 | A Prospective, Multicenter, Controlled Clinical Study of 3D- |
| NCT04362826 | possible_match_missing_info | 0.227 | A Randomized, Double-blind, Placebo Controlled, Parallel Stu |
| NCT07233499 | possible_match_missing_info | 0.353 | Evaluation of the Cardioprotective Effect of Nebivolol on Tr |
| NCT06693024 | possible_match_missing_info | 0.125 | A Cohort Study of Adjuvant Therapy With Naratinib in HER2 Po |
| NCT05900206 | possible_match_missing_info | 0.206 | A Randomized Trial of Trastuzumab Deruxtecan and Biology-Dri |

## Rare — Von Hippel-Lindau, 35M — top potential matches

| NCT | Status | Rank | Title |
|---|---|---|---|
| NCT02420067 | possible_match_missing_info | 0.6 | An International Collaborative Study: Screening for Endolymp |
| NCT03749980 | possible_match_missing_info | 0.5 | MyVHL: Patient Natural History Study |
| NCT05955014 | possible_match_missing_info | 0.4 | Data Collection Protocol for Patients With Von Hippel Lindau |
| NCT07405164 | possible_match_missing_info | 0.286 | A Multicenter, Open-label, Phase 3 Extension Study to Evalua |
| NCT04074135 | possible_match_missing_info | 0.2 | Evaluation of the Natural History and Management of Von Hipp |
