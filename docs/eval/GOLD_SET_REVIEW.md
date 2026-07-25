# Gold-set review (v0 — machine-proposed)

Judge: `claude-sonnet-4-6` · 2366 labels across 13 profiles × 182 trials · est. seed cost $2.6780

These labels were proposed by an LLM judge to activate the validation metrics. **Review and correct** — flip wrong labels directly in `evals/fixtures/layered-validation.json` (`label` + `gold_match`) and change that row's `source` to `human-reviewed`. Only `gold_match:true` counts toward recall/precision; only `non_match` permits a hard exclusion.

## p_htn — Common — Hypertension, 62F

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension, not systemic hypertension |
| NCT07580014 | non_match |  | Glaucoma study, unrelated to hypertension |
| NCT05460416 | non_match |  | Frozen embryo transfer/preeclampsia prevention, not hypertension |
| NCT06791668 | non_match |  | Preeclampsia treatment, not resistant hypertension |
| NCT06632379 | non_match |  | Postpartum hypertensive disorders, patient is not postpartum |
| NCT07176260 | non_match |  | Pre-capillary pulmonary hypertension, not systemic hypertension |
| NCT06139523 | non_match |  | Pediatric OCT imaging, unrelated to hypertension |
| NCT04532489 | non_match |  | PET imaging radiotracer study for healthy controls |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension, not systemic hypertension |
| NCT07041281 | non_match |  | Pregnancy-associated hypertension, patient not pregnant |
| NCT06877234 | match | ✓ | Essential hypertension trial; age ≤65 fits patient aged 62 |
| NCT05566002 | non_match |  | Pulmonary hypertension AI evaluation, not systemic hypertension |
| NCT02770066 | match | ✓ | Resistant hypertension/renovascular; patient has resistant hypertension |
| NCT05611268 | non_match |  | Eisenmenger syndrome, unrelated to systemic hypertension |
| NCT06511479 | non_match |  | Black women with hypertension only; patient race not specified but trial targets specific population |
| NCT05795335 | non_match |  | Breast cancer CDK4/6 inhibitor study, unrelated to hypertension |
| NCT05056350 | non_match |  | Breast cancer return-to-work study, unrelated to hypertension |
| NCT06188520 | non_match |  | Advanced breast cancer, unrelated to hypertension |
| NCT07347600 | non_match |  | Breast cancer, unrelated to hypertension |
| NCT05216432 | non_match |  | PIK3CA mutation solid tumors, unrelated to hypertension |
| NCT06123988 | non_match |  | Advanced breast cancer exercise/fasting study, unrelated |
| NCT06111417 | non_match |  | BRCA1/2 breast cancer screening, unrelated to hypertension |
| NCT07285382 | non_match |  | HR+ HER2- advanced breast cancer, unrelated to hypertension |
| NCT06686459 | non_match |  | Invasive breast cancer radiotherapy study, unrelated |
| NCT06032390 | non_match |  | Mammography screening for breast cancer, unrelated |
| NCT03909282 | non_match |  | Ductal carcinoma in situ breast study, unrelated |
| NCT04265937 | non_match |  | Breast cancer genetic susceptibility study, unrelated |
| NCT06330064 | non_match |  | Solid tumor oncology study, unrelated to hypertension |
| NCT07257809 | non_match |  | Breast cancer T-DM1 thrombocytopenia study, unrelated |
| NCT05787834 | non_match |  | Cancer respiratory muscle training study, unrelated |
| NCT07591857 | non_match |  | Breast cancer cognitive impairment study, unrelated |
| NCT07101601 | non_match |  | Advanced breast cancer phase 1, unrelated to hypertension |
| NCT06906601 | non_match |  | Breast surgery preoperative tracking, unrelated |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms genetics, unrelated to hypertension |
| NCT03749980 | non_match |  | Von Hippel-Lindau disease registry, unrelated |
| NCT01496625 | non_match |  | Retinal disease biorepository, unrelated to hypertension |
| NCT07171905 | non_match |  | VHL syndrome theranostic study, unrelated |
| NCT00001238 | non_match |  | VHL/renal cancer study, unrelated to hypertension |
| NCT05424016 | non_match |  | VHL CNS hemangioblastoma propranolol trial, unrelated |
| NCT06194669 | non_match |  | VHL renal cell carcinoma somatic mutation study, unrelated |
| NCT04924075 | non_match |  | Pheochromocytoma/VHL belzutifan study, unrelated |
| NCT05955014 | non_match |  | VHL disease data collection, unrelated to hypertension |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumor screening, unrelated |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumors study, unrelated |
| NCT07167329 | non_match |  | VHL belzutifan real-world study, unrelated |
| NCT06553339 | non_match |  | VHL/renal cell carcinoma phase 1, unrelated |
| NCT07557225 | non_match |  | CAIX PET/CT imaging for renal/VHL tumors, unrelated |
| NCT06573723 | non_match |  | Rare diseases registry including VHL, not hypertension focus |
| NCT03050268 | non_match |  | Childhood cancer predisposition genetics, unrelated |
| NCT07405164 | non_match |  | VHL belzutifan extension study, unrelated to hypertension |
| NCT06951646 | non_match |  | NSCLC trial, not hypertension |
| NCT06939127 | non_match |  | NSCLC trial, not hypertension |
| NCT07247227 | non_match |  | NSCLC trial, not hypertension |
| NCT07510724 | non_match |  | Lung cancer trial, not hypertension |
| NCT06467500 | non_match |  | NSCLC trial, not hypertension |
| NCT05363319 | non_match |  | NSCLC trial, not hypertension |
| NCT05060796 | non_match |  | NSCLC CAR-T trial, not hypertension |
| NCT05873686 | non_match |  | Advanced solid tumor oncology, not hypertension |
| NCT03786003 | non_match |  | NSCLC surgical trial, not hypertension |
| NCT06730503 | non_match |  | Lung cancer immunotherapy study, not hypertension |
| NCT07111520 | non_match |  | NSCLC trial, not hypertension |
| NCT06224387 | non_match |  | Solid tumor oncology trial, not hypertension |
| NCT06055465 | non_match |  | NSCLC trial, not hypertension |
| NCT05234307 | non_match |  | NSCLC trial, not hypertension |
| NCT06248606 | non_match |  | NSCLC KRAS trial, not hypertension |
| NCT06037733 | non_match |  | NSCLC radiotherapy trial, not hypertension |
| NCT07006727 | non_match |  | SCLC trial, not hypertension |
| NCT05600400 | non_match |  | Prostate cancer trial; male only, wrong disease |
| NCT07450599 | non_match |  | Prostate cancer trial; male only, wrong disease |
| NCT06613100 | non_match |  | Prostate cancer trial; male only, wrong disease |
| NCT06449781 | non_match |  | Prostate cancer trial; male only, wrong disease |
| NCT04992728 | non_match |  | Prostate cancer trial; male only, wrong disease |
| NCT03802851 | non_match |  | Prostate cancer/LUTS trial, not hypertension |
| NCT06392737 | non_match |  | Prostate cancer biopsy trial; male only |
| NCT07180381 | non_match |  | Prostate cancer trial; male only, wrong disease |
| NCT05019846 | non_match |  | Prostate cancer trial; male only, wrong disease |
| NCT07427043 | non_match |  | Prostate surgery trial; male only, wrong disease |
| NCT06288113 | non_match |  | Prostate cancer trial; male only, wrong disease |
| NCT06756334 | non_match |  | Prostate cancer imaging trial; male only |
| NCT06773598 | non_match |  | Prostate cancer trial, not hypertension |
| NCT05313815 | non_match |  | Prostate cancer trial; male only, wrong disease |
| NCT06617923 | non_match |  | Ovarian cancer trial, not hypertension |
| NCT06842524 | non_match |  | PCOS trial, not hypertension |
| NCT06693596 | non_match |  | Adnexal mass in young patients (≤20), wrong age/disease |
| NCT05444270 | non_match |  | Ovarian cancer trial, not hypertension |
| NCT06775470 | non_match |  | Ovarian cancer trial, not hypertension |
| NCT05470920 | non_match |  | Ovarian/pancreatic cancer trial, not hypertension |
| NCT07303894 | non_match |  | Ovarian cancer trial, not hypertension |
| NCT06564428 | non_match |  | Ovarian cancer cohort, not hypertension |
| NCT07129434 | non_match |  | PCOS/obesity trial, not hypertension |
| NCT06856499 | non_match |  | Ovarian cancer trial, not hypertension |
| NCT06305299 | non_match |  | Ovarian cancer CAR-T trial, not hypertension |
| NCT07138222 | non_match |  | Melanoma trial, not hypertension |
| NCT06709872 | non_match |  | Ovarian cancer biomarker study, not hypertension |
| NCT05502016 | non_match |  | Type 2 diabetes trial; requires HbA1c ≥6.5%, patient has 5.6% |
| NCT06852950 | non_match |  | Diabetes/hyperglycemia requiring insulin, not hypertension |
| NCT06842108 | non_match |  | Type 2 diabetes trial; requires T2DM diagnosis, not hypertension |
| NCT07036796 | non_match |  | Diabetic neuropathy trial; requires T2DM diagnosis |
| NCT06572345 | non_match |  | Pediatric T2DM/obesity trial; age 12-17, wrong population |
| NCT06337812 | non_match |  | T2DM with heart failure trial, not hypertension |
| NCT07196371 | non_match |  | Type 2 diabetes trial; patient has hypertension, HbA1c 5.6% excludes her |
| NCT06115265 | non_match |  | Requires HbA1c ≥5.7%; patient's HbA1c is 5.6%, clearly excluded |
| NCT06180837 | non_match |  | Lifestyle/sleep study, age limit 18-45; patient is 62 |
| NCT06798181 | non_match |  | Type 2 diabetes neuropathic pain study; patient has hypertension not diabetes |
| NCT07187830 | non_match |  | Requires T2DM and CKD; patient has neither diabetes nor CKD |
| NCT05822544 | non_match |  | Healthy subjects only; patient has hypertension and comorbidities |
| NCT06080425 | non_match |  | Type 2 diabetes trial; patient does not have diabetes |
| NCT02836808 | non_match |  | Type 2 diabetes management trial; patient has hypertension not diabetes |
| NCT07216508 | non_match |  | Liver transplant glycemic control; unrelated to hypertension |
| NCT05539196 | non_match |  | Parkinson's disease pallidotomy registry; unrelated condition |
| NCT06098612 | non_match |  | Parkinson's disease PET imaging; unrelated condition |
| NCT07630545 | non_match |  | Parkinson's disease drug study; unrelated condition |
| NCT06467695 | non_match |  | Parkinson's disease tDCS trial; unrelated condition |
| NCT06835595 | non_match |  | Parkinson's disease TMS biomarker study; unrelated condition |
| NCT06133283 | non_match |  | Parkinson's disease exercise/VR trial; unrelated condition |
| NCT04650932 | non_match |  | Parkinson's disease DBS trial; unrelated condition |
| NCT03551392 | non_match |  | Aging/Parkinson's cognitive study, age 65-89; different condition |
| NCT06490809 | non_match |  | Parkinson's disease physiotherapy trial; unrelated condition |
| NCT06295263 | non_match |  | Parkinson's disease AI diagnosis; unrelated condition |
| NCT07157735 | non_match |  | Parkinson's disease anti-inflammatory trial; unrelated condition |
| NCT05843084 | non_match |  | Parkinson's disease DBS MRI study; unrelated condition |
| NCT06777134 | non_match |  | Multiple sclerosis pelvic floor study; unrelated condition |
| NCT07353216 | non_match |  | Relapsing multiple sclerosis drug trial; unrelated condition |
| NCT06394310 | non_match |  | Multiple sclerosis dry needling trial; unrelated condition |
| NCT06920524 | non_match |  | Spasticity botulinum toxin trial; unrelated condition |
| NCT04721717 | non_match |  | Paralysis writing workshop; unrelated condition |
| NCT04047628 | non_match |  | Multiple sclerosis stem cell transplant trial; unrelated condition |
| NCT05849467 | non_match |  | Multiple sclerosis/PML imaging study; unrelated condition |
| NCT04634994 | non_match |  | Progressive multiple sclerosis PET study; unrelated condition |
| NCT07137624 | non_match |  | Multiple sclerosis gait intervention; unrelated condition |
| NCT07492667 | non_match |  | Multiple sclerosis diagnostic criteria study; unrelated condition |
| NCT07461987 | non_match |  | Multiple sclerosis exercise trial; unrelated condition |
| NCT07355387 | non_match |  | Multiple sclerosis balance intervention; unrelated condition |
| NCT02989298 | non_match |  | ESRD peritoneal dialysis registry; patient has no ESRD |
| NCT04741646 | non_match |  | Pediatric CKD phosphate binder trial, age 6-18; patient is 62 |
| NCT01531257 | non_match |  | Kidney transplant monitoring study; unrelated condition |
| NCT04654000 | non_match |  | Calciphylaxis/hemodialysis trial; unrelated condition |
| NCT05465044 | non_match |  | ESRD hemodialysis trial; patient does not have ESRD |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis study, age 2-18; unrelated condition |
| NCT07206524 | non_match |  | Hemodialysis thromboinflammation study; unrelated condition |
| NCT07241390 | non_match |  | ASCVD/CKD cardiovascular outcomes trial; patient lacks these conditions |
| NCT05753020 | non_match |  | Advanced CKD eGFR <25 required; patient's eGFR is 68 |
| NCT03836482 | non_match |  | Acute on chronic systolic heart failure ICU trial; unrelated condition |
| NCT06572215 | non_match |  | Sickle cell nephropathy or kidney donor study; unrelated condition |
| NCT06677437 | non_match |  | Kidney transplant preparation trial; unrelated condition |
| NCT05858437 | non_match |  | Pediatric CKD stage 5D hemodialysis trial; unrelated condition |
| NCT06360380 | non_match |  | Heart failure/CKD fluid overload trial; unrelated condition |
| NCT06400927 | non_match |  | Heart failure outpatient management trial; unrelated condition |
| NCT05146336 | non_match |  | Septic shock critical care registry; unrelated condition |
| NCT05636176 | non_match |  | Heart failure preserved ejection fraction trial; unrelated condition |
| NCT04237701 | non_match |  | Heart failure registry, not hypertension |
| NCT05486000 | non_match |  | Targets chronic left heart failure, not hypertension |
| NCT07318103 | non_match |  | Heart failure fluid retention trial, not hypertension |
| NCT07385417 | non_match |  | Atrial fibrillation/HFpEF trial, not hypertension |
| NCT06937827 | non_match |  | HFpEF readmission study, not hypertension |
| NCT04441203 | non_match |  | Chronic heart failure management, not hypertension |
| NCT07489105 | non_match |  | Heart failure yoga study, not hypertension |
| NCT05582044 | non_match |  | HFpEF exercise study, not hypertension |
| NCT06023589 | non_match |  | Pediatric asthma trial, completely different disease |
| NCT06621056 | non_match |  | Asthma exacerbations cohort, not hypertension |
| NCT07320066 | non_match |  | Asthma rehabilitation, not hypertension |
| NCT07508280 | non_match |  | Asthma exercise trial, not hypertension |
| NCT05114096 | non_match |  | Preterm birth trial; patient not pregnant |
| NCT05632588 | non_match |  | Pediatric near-fatal asthma, not hypertension |
| NCT04763447 | non_match |  | Severe allergic asthma trial, not hypertension |
| NCT07129616 | non_match |  | Pediatric asthma monitoring, not hypertension |
| NCT05999032 | non_match |  | Pediatric asthma program, not hypertension |
| NCT03505216 | non_match |  | Pediatric airway cohort, not hypertension |
| NCT06837922 | non_match |  | Asthma monoclonal antibody trial, not hypertension |
| NCT06902766 | non_match |  | Pediatric asthma digital management, not hypertension |
| NCT06236880 | non_match |  | Major depressive disorder trial, not hypertension |
| NCT05973851 | non_match |  | MDD pharmacological trial, not hypertension |
| NCT07115628 | non_match |  | MDD/ECT trial, not hypertension |
| NCT07041073 | non_match |  | MDD neurofeedback trial, not hypertension |
| NCT06793397 | non_match |  | MDD psilocybin trial, not hypertension |
| NCT06045897 | non_match |  | Psychotic disorders EEG study, not hypertension |
| NCT06443216 | non_match |  | MDD sleep modulation trial, not hypertension |
| NCT07528014 | non_match |  | Depressed mood treatment study, not hypertension |
| NCT06780917 | non_match |  | MDD/MCI cognitive assessment, not hypertension |
| NCT05480150 | non_match |  | Bipolar/MDD study, not hypertension |
| NCT07050355 | non_match |  | Post-stroke depression/walking trial, not hypertension |
| NCT06072898 | non_match |  | Psilocybin depression neuroimaging, not hypertension |

## p_breast — Cancer — Breast cancer, 48F, HER2-negative

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension study, not breast cancer. |
| NCT07580014 | non_match |  | Glaucoma study, not breast cancer. |
| NCT05460416 | non_match |  | Frozen embryo transfer/preeclampsia, not breast cancer. |
| NCT06791668 | non_match |  | Preeclampsia/magnesium sulphate study, not breast cancer. |
| NCT06632379 | non_match |  | Postpartum hypertension/atorvastatin, not breast cancer. |
| NCT07176260 | non_match |  | Pulmonary hypertension study, not breast cancer. |
| NCT06139523 | non_match |  | Pediatric OCT retinal imaging, not breast cancer. |
| NCT04532489 | non_match |  | PET imaging radiotracer in normal subjects, not breast cancer. |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension registry, not breast cancer. |
| NCT07041281 | non_match |  | Pregnancy-associated hypertension, not breast cancer. |
| NCT06877234 | non_match |  | Essential hypertension treatment study, not breast cancer. |
| NCT05566002 | non_match |  | Pulmonary hypertension AI evaluation, not breast cancer. |
| NCT02770066 | non_match |  | Renovascular hypertension/renal angioplasty, not breast cancer. |
| NCT05611268 | non_match |  | Eisenmenger syndrome, not breast cancer. |
| NCT06511479 | non_match |  | Hypertension in Black women, not breast cancer. |
| NCT05795335 | match | ✓ | HR+ breast cancer, CDK4/6 inhibitors; patient is HR+, no clear exclusion. |
| NCT05056350 | match | ✓ | Non-metastatic breast cancer return-to-work study; patient fits. |
| NCT06188520 | match | ✓ | ER+ HER2- advanced breast cancer; patient is ER+/HER2-negative female. |
| NCT07347600 | ambiguous |  | Requires endocrine-resistant PIK3CA-mutated HR+/HER2- advanced disease; patient is stage II, unknown PIK3CA. |
| NCT05216432 | non_match |  | Requires documented PIK3CA mutation; patient's status unknown but trial requires confirmed mutation. |
| NCT06123988 | ambiguous |  | Targets metastatic/advanced HR+ breast cancer; patient is stage II, not metastatic. |
| NCT06111417 | match | ✓ | BRCA1/2 screening in breast cancer patients; patient qualifies. |
| NCT07285382 | non_match |  | Advanced/metastatic HR+/HER2- breast cancer; patient is stage II, not advanced. |
| NCT06686459 | ambiguous |  | Post-surgery invasive breast cancer with positive nodes; patient's surgical status unknown. |
| NCT06032390 | non_match |  | Screening mammography program ages 50-69; patient is 48. |
| NCT03909282 | non_match |  | DCIS only; patient has invasive breast cancer. |
| NCT04265937 | match | ✓ | Genetic susceptibility in breast cancer patients; patient qualifies. |
| NCT06330064 | ambiguous |  | Pan-tumor solid tumor trial; breast cancer possible but unclear biomarker requirements. |
| NCT07257809 | non_match |  | Requires prior T-DM1 therapy; patient is HER2-negative, T-DM1 not indicated. |
| NCT05787834 | match | ✓ | Breast cancer patients receiving chemotherapy; patient fits. |
| NCT07591857 | match | ✓ | Cognitive impairment in breast cancer women; patient qualifies. |
| NCT07101601 | match | ✓ | Advanced breast cancer phase 1; breast cancer patient, no clear exclusion. |
| NCT06906601 | ambiguous |  | Requires breast-conserving surgery indication; patient's surgical plan unknown. |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms, not breast cancer. |
| NCT03749980 | non_match |  | Von Hippel-Lindau disease, not breast cancer. |
| NCT01496625 | non_match |  | Retinal diseases biorepository, not breast cancer. |
| NCT07171905 | non_match |  | Von Hippel-Lindau/CAIX theranostic study, not breast cancer. |
| NCT00001238 | non_match |  | VHL/renal urologic malignancies, not breast cancer. |
| NCT05424016 | non_match |  | VHL hemangioblastoma CNS treatment, not breast cancer. |
| NCT06194669 | non_match |  | VHL renal tubule somatic mutation study, not breast cancer. |
| NCT04924075 | non_match |  | Pheochromocytoma/paraganglioma/VHL, not breast cancer. |
| NCT05955014 | non_match |  | Von Hippel-Lindau disease data collection, not breast cancer. |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumor screening, not breast cancer. |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumors, not breast cancer. |
| NCT07167329 | non_match |  | Von Hippel-Lindau syndrome/belzutifan, not breast cancer. |
| NCT06553339 | non_match |  | VHL/clear cell renal cell carcinoma, not breast cancer. |
| NCT07557225 | non_match |  | CAIX-expressing tumors PET imaging; primarily renal, not breast cancer. |
| NCT06573723 | non_match |  | Rare diseases registry (VHL, etc.), not breast cancer. |
| NCT03050268 | non_match |  | Childhood cancer predisposition/leukemia, not breast cancer. |
| NCT07405164 | non_match |  | VHL belzutifan extension study, not breast cancer. |
| NCT06951646 | non_match |  | NSCLC trial, completely different disease from breast cancer |
| NCT06939127 | non_match |  | NSCLC neoadjuvant trial, not breast cancer |
| NCT07247227 | non_match |  | NSCLC trial, not breast cancer |
| NCT07510724 | non_match |  | Lung cancer trial, not breast cancer |
| NCT06467500 | non_match |  | NSCLC trial, not breast cancer |
| NCT05363319 | non_match |  | NSCLC observational study, not breast cancer |
| NCT05060796 | non_match |  | EGFR CAR-T for NSCLC, not breast cancer |
| NCT05873686 | ambiguous |  | Advanced solid tumors phase 1; patient has stage II breast cancer, likely not advanced enough |
| NCT03786003 | non_match |  | NSCLC surgical trial, not breast cancer |
| NCT06730503 | non_match |  | Lung cancer immunotherapy study, not breast cancer |
| NCT07111520 | non_match |  | NSCLC trial, not breast cancer |
| NCT06224387 | ambiguous |  | Solid tumors phase 1 but requires failed standard treatment; stage II breast cancer may not qualify |
| NCT06055465 | non_match |  | Resectable NSCLC neoadjuvant trial, not breast cancer |
| NCT05234307 | non_match |  | Advanced NSCLC trial, not breast cancer |
| NCT06248606 | non_match |  | KRAS G12C NSCLC trial, not breast cancer |
| NCT06037733 | non_match |  | Advanced NSCLC radiotherapy trial, not breast cancer |
| NCT07006727 | non_match |  | Small cell lung cancer trial, not breast cancer |
| NCT05600400 | non_match |  | Prostate cancer trial, wrong disease and wrong sex |
| NCT07450599 | non_match |  | Prostate cancer trial, wrong disease and wrong sex |
| NCT06613100 | non_match |  | Prostate cancer trial, wrong disease and wrong sex |
| NCT06449781 | non_match |  | Prostate cancer trial, wrong disease and wrong sex |
| NCT04992728 | non_match |  | Prostate cancer imaging trial, male only, wrong disease |
| NCT03802851 | non_match |  | Prostate cancer LUTS trial, not breast cancer |
| NCT06392737 | non_match |  | Prostate cancer biopsy trial, male only, wrong disease |
| NCT07180381 | non_match |  | Prostate cancer imaging trial, male only, wrong disease |
| NCT05019846 | non_match |  | Prostate cancer radiotherapy trial, male only, wrong disease |
| NCT07427043 | non_match |  | Prostatectomy analgesia trial, male only, wrong disease |
| NCT06288113 | non_match |  | Metastatic castration-resistant prostate cancer, male only |
| NCT06756334 | non_match |  | Prostate cancer imaging trial, male only, wrong disease |
| NCT06773598 | non_match |  | Prostate cancer MRI validation, wrong disease |
| NCT05313815 | non_match |  | High-risk prostate cancer RT trial, wrong disease |
| NCT06617923 | non_match |  | Ovarian cancer trial, different disease from breast cancer |
| NCT06842524 | non_match |  | PCOS trial, not breast cancer |
| NCT06693596 | non_match |  | Adnexal mass in patients ≤20 years, wrong disease and age |
| NCT05444270 | non_match |  | Recurrent epithelial ovarian cancer trial, not breast cancer |
| NCT06775470 | non_match |  | Ovarian cancer BRCA study, not breast cancer |
| NCT05470920 | non_match |  | Ovarian/pancreatic cancer genetic testing trial, not breast cancer |
| NCT07303894 | non_match |  | Ovarian cancer thrombin trial, not breast cancer |
| NCT06564428 | non_match |  | Hereditary ovarian cancer cohort, not breast cancer |
| NCT07129434 | non_match |  | PCOS/obesity maternal study, not breast cancer |
| NCT06856499 | non_match |  | BRCA/HRD platinum-resistant ovarian cancer, not breast cancer |
| NCT06305299 | non_match |  | B7-H3 CAR-T for ovarian cancer, not breast cancer |
| NCT07138222 | non_match |  | Melanoma immunotherapy trial, not breast cancer |
| NCT06709872 | non_match |  | Stage I ovarian cancer diagnostic trial, not breast cancer |
| NCT05502016 | non_match |  | Type 2 diabetes self-management trial, not breast cancer |
| NCT06852950 | non_match |  | Type 2 diabetes glucose monitoring trial, not breast cancer |
| NCT06842108 | non_match |  | Type 2 diabetes cardiopulmonary study, not breast cancer |
| NCT07036796 | non_match |  | Diabetic peripheral neuropathy trial, not breast cancer |
| NCT06572345 | non_match |  | Pediatric obesity/T2DM trial, wrong disease and age range |
| NCT06337812 | non_match |  | Type 2 diabetes with heart failure trial, not breast cancer |
| NCT07196371 | non_match |  | Type 2 diabetes trial, unrelated to breast cancer |
| NCT06115265 | non_match |  | Ketogenic diet/diabetes trial, unrelated to breast cancer |
| NCT06180837 | non_match |  | Sleep/cardiometabolic risk study, unrelated to breast cancer |
| NCT06798181 | non_match |  | Diabetic neuropathic pain study, unrelated to breast cancer |
| NCT07187830 | non_match |  | CKD/T2DM semaglutide study, unrelated to breast cancer |
| NCT05822544 | non_match |  | Healthy subjects only, patient has active breast cancer |
| NCT06080425 | non_match |  | Type 2 diabetes rural Kentucky study, unrelated to breast cancer |
| NCT02836808 | non_match |  | Type 2 diabetes management study, unrelated to breast cancer |
| NCT07216508 | non_match |  | Liver transplant glycemic control, unrelated to breast cancer |
| NCT05539196 | non_match |  | Parkinson's disease pallidotomy registry, unrelated to breast cancer |
| NCT06098612 | non_match |  | Parkinson's disease PET imaging, unrelated to breast cancer |
| NCT07630545 | non_match |  | Parkinson's disease healthy volunteer study, unrelated to breast cancer |
| NCT06467695 | non_match |  | Parkinson's disease tDCS study, unrelated to breast cancer |
| NCT06835595 | non_match |  | Parkinson's disease TMS biomarker study, unrelated to breast cancer |
| NCT06133283 | non_match |  | Parkinson's disease exercise/VR study, unrelated to breast cancer |
| NCT04650932 | non_match |  | Parkinson's disease DBS study, unrelated to breast cancer |
| NCT03551392 | non_match |  | Aging/Parkinson's NIR stimulation study, unrelated to breast cancer |
| NCT06490809 | non_match |  | Parkinson's disease physiotherapy study, unrelated to breast cancer |
| NCT06295263 | non_match |  | Parkinson's disease AI diagnosis study, unrelated to breast cancer |
| NCT07157735 | non_match |  | Parkinson's disease anti-inflammatory trial, unrelated to breast cancer |
| NCT05843084 | non_match |  | Parkinson's disease DBS MRI study, unrelated to breast cancer |
| NCT06777134 | non_match |  | Multiple sclerosis pelvic floor study, unrelated to breast cancer |
| NCT07353216 | non_match |  | Relapsing multiple sclerosis ofatumumab trial, unrelated to breast cancer |
| NCT06394310 | non_match |  | Multiple sclerosis dry needling study, unrelated to breast cancer |
| NCT06920524 | non_match |  | Spasticity botulinum toxin study, unrelated to breast cancer |
| NCT04721717 | non_match |  | Paralysis/spinal cord injury writing workshop, unrelated to breast cancer |
| NCT04047628 | non_match |  | Multiple sclerosis stem cell transplant trial, unrelated to breast cancer |
| NCT05849467 | non_match |  | Multiple sclerosis/PML imaging study, unrelated to breast cancer |
| NCT04634994 | non_match |  | Progressive MS synaptic density study, unrelated to breast cancer |
| NCT07137624 | non_match |  | Multiple sclerosis gait study, unrelated to breast cancer |
| NCT07492667 | non_match |  | Multiple sclerosis diagnostic criteria study, unrelated to breast cancer |
| NCT07461987 | non_match |  | Multiple sclerosis Tai Chi exercise study, unrelated to breast cancer |
| NCT07355387 | non_match |  | Multiple sclerosis balance intervention, unrelated to breast cancer |
| NCT02989298 | non_match |  | Peritoneal dialysis registry for ESRD, unrelated to breast cancer |
| NCT04741646 | non_match |  | Pediatric CKD phosphate binder study, unrelated to breast cancer |
| NCT01531257 | non_match |  | Kidney transplant monitoring study, unrelated to breast cancer |
| NCT04654000 | non_match |  | Calciphylaxis hemodialysis study, unrelated to breast cancer |
| NCT05465044 | non_match |  | ESRD hemodialysis veterans trial, unrelated to breast cancer |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis study, unrelated to breast cancer |
| NCT07206524 | non_match |  | Hemodialysis magnesium dialysate study, unrelated to breast cancer |
| NCT07241390 | non_match |  | ASCVD/CKD cardiovascular outcomes trial, unrelated to breast cancer |
| NCT05753020 | non_match |  | Advanced CKD decision-making study, unrelated to breast cancer |
| NCT03836482 | non_match |  | Acute on chronic heart failure SCD study, unrelated to breast cancer |
| NCT06572215 | non_match |  | Sickle cell nephropathy/kidney donation study, unrelated to breast cancer |
| NCT06677437 | non_match |  | Kidney transplant endovascular preparation study, unrelated to breast cancer |
| NCT05858437 | non_match |  | Pediatric CKD propionic acid study, unrelated to breast cancer |
| NCT06360380 | non_match |  | Heart failure fluid overload device study, unrelated to breast cancer |
| NCT06400927 | non_match |  | Heart failure AI virtual assistant study, unrelated to breast cancer |
| NCT05146336 | non_match |  | Septic shock CytoSorb registry, unrelated to breast cancer |
| NCT05636176 | non_match |  | Heart failure ziltivekimab trial, unrelated to breast cancer |
| NCT04237701 | non_match |  | Heart failure registry; patient has breast cancer, not heart failure. |
| NCT05486000 | non_match |  | Left heart failure device trial; unrelated to breast cancer. |
| NCT07318103 | non_match |  | Heart failure fluid retention trial; unrelated to breast cancer. |
| NCT07385417 | non_match |  | Atrial fibrillation/HFpEF trial; unrelated to breast cancer. |
| NCT06937827 | non_match |  | HFpEF readmission study; unrelated to breast cancer. |
| NCT04441203 | non_match |  | Chronic heart failure self-management trial; unrelated to breast cancer. |
| NCT07489105 | non_match |  | Heart failure yoga trial; also requires age ≥55, patient is 48. |
| NCT05582044 | non_match |  | HFpEF exercise trial; unrelated to breast cancer. |
| NCT06023589 | non_match |  | Pediatric asthma trial; unrelated to breast cancer. |
| NCT06621056 | non_match |  | Asthma exacerbations cohort; unrelated to breast cancer. |
| NCT07320066 | non_match |  | Asthma rehabilitation trial; unrelated to breast cancer. |
| NCT07508280 | non_match |  | Asthma exercise trial; unrelated to breast cancer. |
| NCT05114096 | non_match |  | Preterm birth trial; patient is not pregnant and has breast cancer. |
| NCT05632588 | non_match |  | Pediatric near-fatal asthma; unrelated to breast cancer. |
| NCT04763447 | non_match |  | Severe allergic asthma omalizumab trial; unrelated to breast cancer. |
| NCT07129616 | non_match |  | Pediatric asthma remote monitoring; unrelated to breast cancer. |
| NCT05999032 | non_match |  | Pediatric asthma program; unrelated to breast cancer. |
| NCT03505216 | non_match |  | Pediatric airway cohort; unrelated to breast cancer. |
| NCT06837922 | non_match |  | Asthma monoclonal antibody trial; unrelated to breast cancer. |
| NCT06902766 | non_match |  | Pediatric asthma digital management; unrelated to breast cancer. |
| NCT06236880 | non_match |  | Major depressive disorder trial; unrelated to breast cancer. |
| NCT05973851 | non_match |  | Major depressive disorder pharmacological trial; unrelated to breast cancer. |
| NCT07115628 | non_match |  | MDD TMS trial; unrelated to breast cancer. |
| NCT07041073 | non_match |  | MDD neurofeedback trial; unrelated to breast cancer. |
| NCT06793397 | non_match |  | MDD psilocybin trial; unrelated to breast cancer. |
| NCT06045897 | non_match |  | Psychotic disorders EEG trial; unrelated to breast cancer. |
| NCT06443216 | non_match |  | MDD sleep modulation trial; unrelated to breast cancer. |
| NCT07528014 | non_match |  | Depressed mood assessment study; unrelated to breast cancer. |
| NCT06780917 | non_match |  | MCI/MDD cognitive platform study; unrelated to breast cancer. |
| NCT05480150 | non_match |  | Bipolar/MDD longitudinal study; unrelated to breast cancer. |
| NCT07050355 | non_match |  | Post-stroke depression/walking trial; unrelated to breast cancer. |
| NCT06072898 | non_match |  | Psilocybin depression neuroimaging trial; unrelated to breast cancer. |

## p_vhl — Rare — Von Hippel-Lindau, 35M

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension study; unrelated to VHL disease. |
| NCT07580014 | non_match |  | Glaucoma/ocular study; unrelated to VHL disease. |
| NCT05460416 | non_match |  | Embryo transfer/preeclampsia; female only, unrelated to VHL. |
| NCT06791668 | non_match |  | Preeclampsia in females; unrelated to VHL disease. |
| NCT06632379 | non_match |  | Postpartum hypertension in females; unrelated to VHL. |
| NCT07176260 | non_match |  | Pulmonary hypertension study; unrelated to VHL disease. |
| NCT06139523 | non_match |  | Pediatric OCT retinal imaging; unrelated to VHL disease. |
| NCT04532489 | non_match |  | Normal controls without adrenal pathology; patient has pheochromocytoma. |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension registry; unrelated to VHL. |
| NCT07041281 | non_match |  | Postpartum hypertension in females; unrelated to VHL. |
| NCT06877234 | non_match |  | Essential hypertension intervention; unrelated to VHL disease. |
| NCT05566002 | non_match |  | Pulmonary hypertension AI evaluation; unrelated to VHL. |
| NCT02770066 | non_match |  | Renovascular hypertension registry; unrelated to VHL disease. |
| NCT05611268 | non_match |  | Eisenmenger syndrome; unrelated to VHL disease. |
| NCT06511479 | non_match |  | Hypertension in Black women; unrelated to VHL disease. |
| NCT05795335 | non_match |  | HR+ breast cancer CDK4/6 inhibitors; unrelated to VHL. |
| NCT05056350 | non_match |  | Breast cancer return-to-work; unrelated to VHL disease. |
| NCT06188520 | non_match |  | ER+ HER2- breast cancer, female only; unrelated to VHL. |
| NCT07347600 | non_match |  | PIK3CA-mutated HR+/HER2- breast cancer; unrelated to VHL. |
| NCT05216432 | non_match |  | PIK3CA mutation solid tumors; VHL patient lacks PIK3CA mutation. |
| NCT06123988 | non_match |  | HR+ breast cancer exercise/fasting; female only, unrelated to VHL. |
| NCT06111417 | non_match |  | BRCA1/2 breast cancer screening; unrelated to VHL disease. |
| NCT07285382 | non_match |  | HR+ HER2- breast cancer CDK4/6; female only, unrelated to VHL. |
| NCT06686459 | non_match |  | Invasive breast cancer radiotherapy; female only, unrelated to VHL. |
| NCT06032390 | non_match |  | Breast cancer mammography screening; female only, unrelated to VHL. |
| NCT03909282 | non_match |  | DCIS breast cancer; female only, unrelated to VHL disease. |
| NCT04265937 | non_match |  | Breast cancer genetic susceptibility; unrelated to VHL disease. |
| NCT06330064 | non_match |  | Solid tumors I-DXd study; VHL-associated tumors not listed. |
| NCT07257809 | non_match |  | HER2+ breast cancer T-DM1 thrombocytopenia; unrelated to VHL. |
| NCT05787834 | non_match |  | Breast cancer respiratory training; unrelated to VHL disease. |
| NCT07591857 | non_match |  | Breast cancer cognitive impairment; female only, unrelated to VHL. |
| NCT07101601 | non_match |  | Advanced breast cancer phase 1; unrelated to VHL disease. |
| NCT06906601 | non_match |  | Breast cancer preoperative localization; female only, unrelated to VHL. |
| NCT06523582 | match | ✓ | Includes pheochromocytoma and neuroendocrine neoplasms; VHL patient qualifies. |
| NCT03749980 | match | ✓ | VHL natural history study; all VHL patients eligible. |
| NCT01496625 | non_match |  | Retinal disease biorepository; unrelated to VHL disease focus. |
| NCT07171905 | match | ✓ | CAIX target in VHL disease; patient meets age and ECOG criteria. |
| NCT00001238 | match | ✓ | VHL clinical manifestations study; patient has VHL with RCC. |
| NCT05424016 | match | ✓ | Propranolol for CNS hemangioblastomas in VHL; patient has hemangioblastoma. |
| NCT06194669 | match | ✓ | VHL disease kidney study; patient has VHL germline mutation, age fits. |
| NCT04924075 | match | ✓ | Belzutifan for pheochromocytoma/VHL disease; patient has pheochromocytoma. |
| NCT05955014 | match | ✓ | VHL disease data collection; patient has confirmed VHL disease. |
| NCT02420067 | match | ✓ | VHL endolymphatic sac tumor screening; patient has VHL mutation. |
| NCT04074135 | match | ✓ | VHL pancreatic neuroendocrine tumors; patient has VHL germline mutation. |
| NCT07167329 | match | ✓ | Belzutifan real-world VHL study; patient meets age and ECOG criteria. |
| NCT06553339 | match | ✓ | HIF-2α inhibitor for VHL-associated tumors/ccRCC; patient fits criteria. |
| NCT07557225 | match | ✓ | CAIX PET imaging for ccRCC/VHL tumors; patient has RCC and VHL. |
| NCT06573723 | match | ✓ | Rare disease registry includes VHL and pheochromocytoma; patient qualifies. |
| NCT03050268 | non_match |  | Childhood cancer predisposition; focus on pediatric/familial cancer, not VHL. |
| NCT07405164 | ambiguous |  | Extension study for patients already on belzutifan; requires prior enrollment. |
| NCT06951646 | non_match |  | NSCLC trial; patient has VHL disease, not lung cancer |
| NCT06939127 | non_match |  | NSCLC neoadjuvant trial; unrelated to VHL disease |
| NCT07247227 | non_match |  | NSCLC trial; unrelated to VHL disease |
| NCT07510724 | non_match |  | Lung cancer trial; unrelated to VHL disease |
| NCT06467500 | non_match |  | NSCLC trial; unrelated to VHL disease |
| NCT05363319 | non_match |  | NSCLC observational study; unrelated to VHL disease |
| NCT05060796 | non_match |  | NSCLC CAR-T trial; unrelated to VHL disease |
| NCT05873686 | non_match |  | Advanced solid tumors but no VHL/RCC/pheo indication match |
| NCT03786003 | non_match |  | NSCLC surgical trial; unrelated to VHL disease |
| NCT06730503 | non_match |  | NSCLC immunotherapy biomarker study; unrelated to VHL |
| NCT07111520 | non_match |  | NSCLC trial; unrelated to VHL disease |
| NCT06224387 | non_match |  | Solid tumor dose escalation; no VHL/RCC/pheo relevance |
| NCT06055465 | non_match |  | Resectable NSCLC trial; unrelated to VHL disease |
| NCT05234307 | non_match |  | NSCLC trial; unrelated to VHL disease |
| NCT06248606 | non_match |  | KRAS G12C NSCLC trial; unrelated to VHL disease |
| NCT06037733 | non_match |  | Advanced NSCLC radiotherapy trial; unrelated to VHL |
| NCT07006727 | non_match |  | SCLC trial; unrelated to VHL disease |
| NCT05600400 | non_match |  | Prostate cancer trial; unrelated to VHL disease |
| NCT07450599 | non_match |  | Prostate cancer trial; unrelated to VHL disease |
| NCT06613100 | non_match |  | Prostate cancer trial; unrelated to VHL disease |
| NCT06449781 | non_match |  | Prostate cancer trial; unrelated to VHL disease |
| NCT04992728 | non_match |  | Prostate cancer MRI study; unrelated to VHL disease |
| NCT03802851 | non_match |  | Prostate cancer LUTS trial; unrelated to VHL disease |
| NCT06392737 | non_match |  | Prostate cancer biopsy study; unrelated to VHL disease |
| NCT07180381 | non_match |  | Prostate cancer imaging study; unrelated to VHL disease |
| NCT05019846 | non_match |  | Prostate cancer radiotherapy trial; unrelated to VHL |
| NCT07427043 | non_match |  | Prostatectomy analgesia trial; unrelated to VHL disease |
| NCT06288113 | non_match |  | mCRPC lutetium trial; unrelated to VHL disease |
| NCT06756334 | non_match |  | Prostate cancer PET imaging; unrelated to VHL disease |
| NCT06773598 | non_match |  | Prostate cancer MRI ML model; unrelated to VHL disease |
| NCT05313815 | non_match |  | High-risk prostate cancer RT; unrelated to VHL disease |
| NCT06617923 | non_match |  | Ovarian cancer trial; wrong disease and wrong sex |
| NCT06842524 | non_match |  | PCOS trial; female only, unrelated to VHL disease |
| NCT06693596 | non_match |  | Adnexal mass in young females; unrelated to VHL |
| NCT05444270 | non_match |  | Ovarian cancer trial; female only, unrelated to VHL |
| NCT06775470 | non_match |  | Ovarian cancer BRCA study; female only, unrelated to VHL |
| NCT05470920 | non_match |  | Ovarian/pancreatic cancer genetic testing; unrelated to VHL |
| NCT07303894 | non_match |  | Ovarian cancer trial; female only, unrelated to VHL |
| NCT06564428 | non_match |  | Hereditary ovarian cancer; female only, unrelated to VHL |
| NCT07129434 | non_match |  | PCOS/obesity maternal study; unrelated to VHL disease |
| NCT06856499 | non_match |  | Ovarian cancer PARP inhibitor; female only, unrelated to VHL |
| NCT06305299 | non_match |  | Ovarian cancer CAR-T; female only, unrelated to VHL |
| NCT07138222 | non_match |  | Melanoma gonadal toxicity study; unrelated to VHL disease |
| NCT06709872 | non_match |  | Ovarian cancer biomarker study; unrelated to VHL disease |
| NCT05502016 | non_match |  | Type 2 diabetes self-management; unrelated to VHL disease |
| NCT06852950 | non_match |  | Type 2 diabetes glucose monitoring; unrelated to VHL |
| NCT06842108 | non_match |  | Type 2 diabetes cardiopulmonary study; unrelated to VHL |
| NCT07036796 | non_match |  | Diabetic neuropathy trial; unrelated to VHL disease |
| NCT06572345 | non_match |  | Pediatric obesity/T2DM trial; unrelated to VHL disease |
| NCT06337812 | non_match |  | Type 2 diabetes/HFpEF fiber trial; unrelated to VHL |
| NCT07196371 | non_match |  | Type 2 diabetes trial; patient has VHL disease, not diabetes. |
| NCT06115265 | non_match |  | Ketogenic diet for diabetes/prediabetes; unrelated to VHL disease. |
| NCT06180837 | non_match |  | Sleep and cardiometabolic risk study; unrelated to VHL disease. |
| NCT06798181 | non_match |  | Neuropathic pain in type II diabetes; unrelated to VHL disease. |
| NCT07187830 | non_match |  | CKD with type 2 diabetes semaglutide study; unrelated to VHL. |
| NCT05822544 | non_match |  | Healthy subjects phase 1 pharmacokinetics; patient has active disease. |
| NCT06080425 | non_match |  | Type 2 diabetes intervention in rural Kentucky; unrelated to VHL. |
| NCT02836808 | non_match |  | Type 2 diabetes attention model; unrelated to VHL disease. |
| NCT07216508 | non_match |  | Post-liver transplant glycemic control; unrelated to VHL disease. |
| NCT05539196 | non_match |  | Parkinson's disease pallidotomy registry; unrelated to VHL. |
| NCT06098612 | non_match |  | PET imaging for Parkinson's disease; unrelated to VHL. |
| NCT07630545 | non_match |  | Parkinson's disease healthy volunteer phase 1; unrelated to VHL. |
| NCT06467695 | non_match |  | Parkinson's disease tDCS cognitive study; unrelated to VHL. |
| NCT06835595 | non_match |  | Parkinson's disease TMS biomarker study; unrelated to VHL. |
| NCT06133283 | non_match |  | Parkinson's disease exercise/VR study; unrelated to VHL. |
| NCT04650932 | non_match |  | Parkinson's disease deep brain stimulation; unrelated to VHL. |
| NCT03551392 | non_match |  | Aging/Parkinson's near infrared cognition study; unrelated to VHL. |
| NCT06490809 | non_match |  | Parkinson's disease physiotherapy dexterity; unrelated to VHL. |
| NCT06295263 | non_match |  | AI for geriatric/Parkinson's disease; unrelated to VHL. |
| NCT07157735 | non_match |  | Parkinson's disease anti-inflammatory trial; unrelated to VHL. |
| NCT05843084 | non_match |  | Parkinson's disease DBS MRI study; unrelated to VHL. |
| NCT06777134 | non_match |  | Multiple sclerosis pelvic floor study; female only and unrelated to VHL. |
| NCT07353216 | non_match |  | Relapsing multiple sclerosis ofatumumab trial; unrelated to VHL. |
| NCT06394310 | non_match |  | Multiple sclerosis dry needling spasticity; unrelated to VHL. |
| NCT06920524 | non_match |  | Stroke/MS spasticity botulinum toxin study; unrelated to VHL. |
| NCT04721717 | non_match |  | Paralysis writing workshop; unrelated to VHL disease. |
| NCT04047628 | non_match |  | Relapsing MS stem cell transplant trial; unrelated to VHL. |
| NCT05849467 | non_match |  | MS/PML anti-CD8 PET imaging; unrelated to VHL disease. |
| NCT04634994 | non_match |  | Progressive MS synaptic density PET study; unrelated to VHL. |
| NCT07137624 | non_match |  | Multiple sclerosis gait motor imagery study; unrelated to VHL. |
| NCT07492667 | non_match |  | Multiple sclerosis McDonald criteria diagnostic study; unrelated to VHL. |
| NCT07461987 | non_match |  | MS tai chi study; female only and unrelated to VHL. |
| NCT07355387 | non_match |  | MS balance intervention; unrelated to VHL disease. |
| NCT02989298 | non_match |  | Peritoneal dialysis ESRD registry; unrelated to VHL. |
| NCT04741646 | non_match |  | Phosphate binder CKD in children ages 6-18; patient is 35 and has VHL. |
| NCT01531257 | non_match |  | Kidney transplant rejection monitoring; unrelated to VHL disease. |
| NCT04654000 | non_match |  | Calciphylaxis hemodialysis treatment; unrelated to VHL disease. |
| NCT05465044 | non_match |  | ESRD incremental hemodialysis Veterans trial; unrelated to VHL. |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis study; unrelated to VHL. |
| NCT07206524 | non_match |  | Hemodialysis magnesium dialysate thromboinflammation; unrelated to VHL. |
| NCT07241390 | non_match |  | ASCVD/CKD cardiovascular outcomes orforglipron; unrelated to VHL. |
| NCT05753020 | non_match |  | Advanced CKD elderly patients decision tool; unrelated to VHL. |
| NCT03836482 | non_match |  | Acute on chronic heart failure SCD device; unrelated to VHL. |
| NCT06572215 | non_match |  | Sickle cell nephropathy/kidney donor renal assessment; unrelated to VHL. |
| NCT06677437 | non_match |  | Endovascular prep for kidney transplant; unrelated to VHL. |
| NCT05858437 | non_match |  | CKD stage 5D children propionic acid; unrelated to VHL. |
| NCT06360380 | non_match |  | Heart failure/CKD fluid overload device; unrelated to VHL. |
| NCT06400927 | non_match |  | Heart failure AI virtual assistant; unrelated to VHL. |
| NCT05146336 | non_match |  | Septic shock CytoSorb registry; unrelated to VHL. |
| NCT05636176 | non_match |  | Heart failure ziltivekimab morbidity/mortality trial; unrelated to VHL. |
| NCT04237701 | non_match |  | Heart failure registry; unrelated to VHL disease |
| NCT05486000 | non_match |  | Left heart failure treatment; unrelated to VHL disease |
| NCT07318103 | non_match |  | Heart failure fluid retention trial; unrelated to VHL disease |
| NCT07385417 | non_match |  | Atrial fibrillation/HFpEF trial; unrelated to VHL disease |
| NCT06937827 | non_match |  | HFpEF readmission study; unrelated to VHL disease |
| NCT04441203 | non_match |  | Chronic heart failure self-management; unrelated to VHL disease |
| NCT07489105 | non_match |  | Heart failure yoga study; age minimum 55, patient is 35 |
| NCT05582044 | non_match |  | HFpEF exercise study; unrelated to VHL disease |
| NCT06023589 | non_match |  | Pediatric asthma trial; unrelated to VHL disease |
| NCT06621056 | non_match |  | Asthma exacerbations cohort; unrelated to VHL disease |
| NCT07320066 | non_match |  | Asthma rehabilitation trial; unrelated to VHL disease |
| NCT07508280 | non_match |  | Asthma exercise trial; unrelated to VHL disease |
| NCT05114096 | non_match |  | Preterm birth trial; female only, patient is male |
| NCT05632588 | non_match |  | Pediatric near-fatal asthma; unrelated to VHL disease |
| NCT04763447 | non_match |  | Severe allergic asthma omalizumab trial; unrelated to VHL |
| NCT07129616 | non_match |  | Pediatric asthma remote monitoring; unrelated to VHL disease |
| NCT05999032 | non_match |  | Pediatric asthma program; unrelated to VHL disease |
| NCT03505216 | non_match |  | Pediatric airway cohort; unrelated to VHL disease |
| NCT06837922 | non_match |  | Asthma monoclonal antibody trial; unrelated to VHL disease |
| NCT06902766 | non_match |  | Pediatric asthma digital management; unrelated to VHL |
| NCT06236880 | non_match |  | Major depressive disorder trial; unrelated to VHL disease |
| NCT05973851 | non_match |  | Major depressive disorder trial; unrelated to VHL disease |
| NCT07115628 | non_match |  | MDD/ECT trial; unrelated to VHL disease |
| NCT07041073 | non_match |  | MDD neurofeedback trial; unrelated to VHL disease |
| NCT06793397 | non_match |  | MDD psilocybin trial; unrelated to VHL disease |
| NCT06045897 | non_match |  | Psychotic disorders EEG study; unrelated to VHL disease |
| NCT06443216 | non_match |  | MDD sleep modulation trial; unrelated to VHL disease |
| NCT07528014 | non_match |  | Depressed mood esketamine/TMS trial; unrelated to VHL |
| NCT06780917 | non_match |  | MCI/MDD cognitive study; age 60+, patient is 35 |
| NCT05480150 | non_match |  | Bipolar/MDD longitudinal study; unrelated to VHL disease |
| NCT07050355 | non_match |  | Post-stroke depression/walking trial; unrelated to VHL |
| NCT06072898 | non_match |  | Psilocybin depression neuroimaging trial; unrelated to VHL |

## p_nsclc — Cancer — NSCLC, 64M, EGFR-mutated, metastatic

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension study, not NSCLC |
| NCT07580014 | non_match |  | Glaucoma study, unrelated to NSCLC |
| NCT05460416 | non_match |  | Female fertility/embryo transfer study, wrong condition and sex |
| NCT06791668 | non_match |  | Preeclampsia study, wrong condition and sex |
| NCT06632379 | non_match |  | Postpartum hypertension study, wrong condition and sex |
| NCT07176260 | non_match |  | Pre-capillary pulmonary hypertension, not NSCLC |
| NCT06139523 | non_match |  | Retinal disease OCT imaging, unrelated to NSCLC |
| NCT04532489 | non_match |  | Normal volunteer PET imaging study, not NSCLC |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension registry, not NSCLC |
| NCT07041281 | non_match |  | Preeclampsia/hypertension in females, wrong condition |
| NCT06877234 | non_match |  | Essential hypertension intervention, not NSCLC |
| NCT05566002 | non_match |  | Pulmonary hypertension AI evaluation, not NSCLC |
| NCT02770066 | non_match |  | Renovascular hypertension registry, not NSCLC |
| NCT05611268 | non_match |  | Eisenmenger syndrome study, not NSCLC |
| NCT06511479 | non_match |  | Hypertension in Black women, wrong condition and sex |
| NCT05795335 | non_match |  | Hormone receptor-positive breast cancer, not NSCLC |
| NCT05056350 | non_match |  | Breast cancer return to work study, not NSCLC |
| NCT06188520 | non_match |  | ER+ HER2- breast cancer, female only, not NSCLC |
| NCT07347600 | non_match |  | HR+/HER2- breast cancer, not NSCLC |
| NCT05216432 | non_match |  | PIK3CA-mutated solid tumors; no NSCLC-specific arm apparent |
| NCT06123988 | non_match |  | Hormone receptor positive breast cancer, female only |
| NCT06111417 | non_match |  | Breast cancer BRCA screening, not NSCLC |
| NCT07285382 | non_match |  | HR+/HER2- breast cancer, female only, not NSCLC |
| NCT06686459 | non_match |  | Invasive breast cancer radiotherapy, female only |
| NCT06032390 | non_match |  | Breast cancer mammography screening, female only |
| NCT03909282 | non_match |  | DCIS breast cancer, female only, not NSCLC |
| NCT04265937 | non_match |  | Breast cancer genetic susceptibility, not NSCLC |
| NCT06330064 | non_match |  | Pan-tumor solid tumors but requires core biopsy; ambiguous fit but no NSCLC specific arm |
| NCT07257809 | non_match |  | Breast cancer T-DM1 thrombocytopenia study, not NSCLC |
| NCT05787834 | non_match |  | Breast cancer respiratory muscle training; no NSCLC arm |
| NCT07591857 | non_match |  | Breast cancer cognitive impairment, female only |
| NCT07101601 | non_match |  | Advanced breast cancer phase 1, not NSCLC |
| NCT06906601 | non_match |  | Breast cancer preoperative localization, female only |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms, not NSCLC |
| NCT03749980 | non_match |  | Von Hippel-Lindau disease, not NSCLC |
| NCT01496625 | non_match |  | Retinal diseases biorepository, not NSCLC |
| NCT07171905 | non_match |  | Von Hippel-Lindau disease, not NSCLC |
| NCT00001238 | non_match |  | VHL/renal malignancies, not NSCLC |
| NCT05424016 | non_match |  | VHL CNS hemangioblastomas; excludes COPD (contraindication to propranolol) |
| NCT06194669 | non_match |  | VHL renal cell carcinoma, not NSCLC |
| NCT04924075 | non_match |  | Pheochromocytoma/paraganglioma/VHL, not NSCLC |
| NCT05955014 | non_match |  | Von Hippel-Lindau disease data collection, not NSCLC |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumor screening, not NSCLC |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumors, not NSCLC |
| NCT07167329 | non_match |  | VHL syndrome belzutifan study, not NSCLC |
| NCT06553339 | non_match |  | VHL/clear cell RCC, not NSCLC |
| NCT07557225 | non_match |  | CAIX-expressing tumors/RCC, not NSCLC |
| NCT06573723 | non_match |  | Rare diseases registry including VHL, not NSCLC |
| NCT03050268 | non_match |  | Childhood cancer predisposition genetics, not NSCLC |
| NCT07405164 | non_match |  | VHL belzutifan extension study, not NSCLC |
| NCT06951646 | non_match |  | Requires long-term response to first-line immunotherapy; patient had osimertinib (TKI), not immunotherapy |
| NCT06939127 | non_match |  | Requires resectable stage II-IIIB NSCLC; patient has metastatic disease |
| NCT07247227 | match | ✓ | Metastatic NSCLC trial, stage IV eligible, no clear EGFR exclusion stated |
| NCT07510724 | non_match |  | Requires resectable stage II-IIIA NSCLC; patient has metastatic disease |
| NCT06467500 | match | ✓ | Advanced NSCLC, metastatic patient eligible, ECOG 1 fits |
| NCT05363319 | match | ✓ | Observational study of advanced NSCLC; no clear exclusion for EGFR-mutated patients |
| NCT05060796 | match | ✓ | Advanced NSCLC including TKI treatment failure; EGFR-positive patient fits |
| NCT05873686 | match | ✓ | Advanced solid tumors phase 1; metastatic NSCLC qualifies |
| NCT03786003 | non_match |  | Surgical trial for clinical stage T1N0M0 resectable NSCLC; patient is metastatic |
| NCT06730503 | non_match |  | Requires anti-PD-1/PD-L1 treatment; patient is PDL1-negative and on TKI pathway |
| NCT07111520 | match | ✓ | NSCLC phase Ib/II trial; no clear exclusion for EGFR-mutated metastatic patient |
| NCT06224387 | match | ✓ | Advanced solid tumors failed standard treatment; EGFR NSCLC post-osimertinib qualifies |
| NCT06055465 | non_match |  | Explicitly requires EGFR-negative tumor; patient is EGFR-positive |
| NCT05234307 | match | ✓ | Metastatic NSCLC, prior standard therapies allowed; EGFR patient fits |
| NCT06248606 | non_match |  | Requires KRAS G12C mutation; patient has EGFR mutation |
| NCT06037733 | non_match |  | Requires prior chemo plus immunotherapy response; patient had TKI therapy |
| NCT07006727 | non_match |  | Small cell lung cancer trial; patient has NSCLC |
| NCT05600400 | non_match |  | Prostate cancer trial; patient has NSCLC |
| NCT07450599 | non_match |  | Prostate cancer trial; patient has NSCLC |
| NCT06613100 | non_match |  | Prostate cancer trial; patient has NSCLC |
| NCT06449781 | non_match |  | Prostate cancer trial; patient has NSCLC |
| NCT04992728 | non_match |  | Prostate cancer imaging trial; patient has NSCLC |
| NCT03802851 | non_match |  | Prostate cancer trial; patient has NSCLC |
| NCT06392737 | non_match |  | Prostate cancer biopsy trial; patient has NSCLC |
| NCT07180381 | non_match |  | Prostate cancer trial; patient has NSCLC |
| NCT05019846 | non_match |  | Prostate cancer radiotherapy trial; patient has NSCLC |
| NCT07427043 | non_match |  | Prostate surgery pain trial; patient has NSCLC |
| NCT06288113 | non_match |  | Metastatic castration-resistant prostate cancer; patient has NSCLC |
| NCT06756334 | non_match |  | Prostate cancer imaging trial; patient has NSCLC |
| NCT06773598 | non_match |  | Prostate cancer MRI trial; patient has NSCLC |
| NCT05313815 | non_match |  | Prostate cancer radiotherapy trial; patient has NSCLC |
| NCT06617923 | non_match |  | Ovarian cancer trial; patient has NSCLC |
| NCT06842524 | non_match |  | PCOS trial; patient has NSCLC |
| NCT06693596 | non_match |  | Adnexal mass in young females; patient is a 64M with NSCLC |
| NCT05444270 | non_match |  | Ovarian cancer trial; patient has NSCLC |
| NCT06775470 | non_match |  | Ovarian cancer trial; patient has NSCLC |
| NCT05470920 | non_match |  | Ovarian/pancreatic cancer genetic testing; patient has NSCLC |
| NCT07303894 | non_match |  | Ovarian cancer trial; patient has NSCLC |
| NCT06564428 | non_match |  | Ovarian cancer trial; patient has NSCLC |
| NCT07129434 | non_match |  | PCOS/obesity trial; patient has NSCLC |
| NCT06856499 | non_match |  | Ovarian cancer trial; patient has NSCLC |
| NCT06305299 | non_match |  | Ovarian cancer CAR-T trial; patient has NSCLC |
| NCT07138222 | non_match |  | Melanoma trial; patient has NSCLC |
| NCT06709872 | non_match |  | Ovarian cancer trial; patient has NSCLC |
| NCT05502016 | non_match |  | Type 2 diabetes trial; patient has NSCLC |
| NCT06852950 | non_match |  | Diabetes glucose monitoring trial; patient has NSCLC |
| NCT06842108 | non_match |  | Type 2 diabetes trial; patient has NSCLC |
| NCT07036796 | non_match |  | Diabetic neuropathy trial; patient has NSCLC |
| NCT06572345 | non_match |  | Pediatric obesity/diabetes trial; patient has NSCLC |
| NCT06337812 | non_match |  | Diabetes and heart failure trial; patient has NSCLC |
| NCT07196371 | non_match |  | Type 2 diabetes trial, not NSCLC |
| NCT06115265 | non_match |  | Type 2 diabetes/diet trial, not NSCLC |
| NCT06180837 | non_match |  | Sleep/cardiometabolic study, not NSCLC |
| NCT06798181 | non_match |  | Diabetic neuropathic pain trial, not NSCLC |
| NCT07187830 | non_match |  | CKD/diabetes trial, not NSCLC |
| NCT05822544 | non_match |  | Healthy subjects only, not NSCLC |
| NCT06080425 | non_match |  | Type 2 diabetes rural Kentucky trial, not NSCLC |
| NCT02836808 | non_match |  | Type 2 diabetes management trial, not NSCLC |
| NCT07216508 | non_match |  | Liver transplant glycemic control, not NSCLC |
| NCT05539196 | non_match |  | Parkinson's disease pallidotomy registry, not NSCLC |
| NCT06098612 | non_match |  | Parkinson's disease PET imaging, not NSCLC |
| NCT07630545 | non_match |  | Parkinson's disease healthy volunteer study, not NSCLC |
| NCT06467695 | non_match |  | Parkinson's disease tDCS trial, not NSCLC |
| NCT06835595 | non_match |  | Parkinson's disease TMS biomarker study, not NSCLC |
| NCT06133283 | non_match |  | Parkinson's disease exercise/VR trial, not NSCLC |
| NCT04650932 | non_match |  | Parkinson's disease DBS trial, not NSCLC |
| NCT03551392 | non_match |  | Aging/Parkinson's cognition study, not NSCLC |
| NCT06490809 | non_match |  | Parkinson's disease physiotherapy trial, not NSCLC |
| NCT06295263 | non_match |  | AI for geriatric/Parkinson's diseases, not NSCLC |
| NCT07157735 | non_match |  | Parkinson's disease anti-inflammatory trial, not NSCLC |
| NCT05843084 | non_match |  | Parkinson's disease DBS MRI study, not NSCLC |
| NCT06777134 | non_match |  | Multiple sclerosis pelvic floor study, not NSCLC |
| NCT07353216 | non_match |  | Relapsing multiple sclerosis trial, not NSCLC |
| NCT06394310 | non_match |  | Multiple sclerosis dry needling trial, not NSCLC |
| NCT06920524 | non_match |  | Spasticity/botulinum toxin trial, not NSCLC |
| NCT04721717 | non_match |  | Paralysis/spinal cord injury writing workshop, not NSCLC |
| NCT04047628 | non_match |  | Relapsing multiple sclerosis stem cell trial, not NSCLC |
| NCT05849467 | non_match |  | Multiple sclerosis/PML PET imaging, not NSCLC |
| NCT04634994 | non_match |  | Progressive multiple sclerosis PET trial, not NSCLC |
| NCT07137624 | non_match |  | Multiple sclerosis gait intervention, not NSCLC |
| NCT07492667 | non_match |  | Multiple sclerosis diagnostic criteria study, not NSCLC |
| NCT07461987 | non_match |  | Multiple sclerosis exercise trial, females only |
| NCT07355387 | non_match |  | Multiple sclerosis balance intervention, not NSCLC |
| NCT02989298 | non_match |  | Peritoneal dialysis registry, not NSCLC |
| NCT04741646 | non_match |  | Pediatric CKD phosphate binder trial, not NSCLC |
| NCT01531257 | non_match |  | Kidney transplant monitoring study, not NSCLC |
| NCT04654000 | non_match |  | Calciphylaxis hemodialysis trial, not NSCLC |
| NCT05465044 | non_match |  | ESRD hemodialysis trial, not NSCLC |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis trial, not NSCLC |
| NCT07206524 | non_match |  | Hemodialysis dialysate study, not NSCLC |
| NCT07241390 | non_match |  | ASCVD/CKD cardiovascular outcomes trial, not NSCLC |
| NCT05753020 | non_match |  | Advanced CKD elderly patients trial, not NSCLC |
| NCT03836482 | non_match |  | Heart failure/CKD device trial, not NSCLC |
| NCT06572215 | non_match |  | Sickle cell nephropathy/kidney donation study, not NSCLC |
| NCT06677437 | non_match |  | Kidney transplant preparation trial, not NSCLC |
| NCT05858437 | non_match |  | Pediatric CKD hemodialysis trial, not NSCLC |
| NCT06360380 | non_match |  | Heart failure/CKD fluid management trial, not NSCLC |
| NCT06400927 | non_match |  | Heart failure AI assistant trial; COPD excluded |
| NCT05146336 | non_match |  | Septic shock CytoSorb registry, not NSCLC |
| NCT05636176 | non_match |  | Heart failure morbidity/mortality trial, not NSCLC |
| NCT04237701 | non_match |  | Heart failure registry, unrelated to NSCLC |
| NCT05486000 | non_match |  | Left heart failure device study, unrelated to NSCLC |
| NCT07318103 | non_match |  | Heart failure fluid retention, unrelated to NSCLC |
| NCT07385417 | non_match |  | Atrial fibrillation/HFpEF, unrelated to NSCLC |
| NCT06937827 | non_match |  | HFpEF readmission study, unrelated to NSCLC |
| NCT04441203 | non_match |  | Chronic heart failure management, unrelated to NSCLC |
| NCT07489105 | non_match |  | Heart failure yoga study, unrelated to NSCLC |
| NCT05582044 | non_match |  | HFpEF exercise study, unrelated to NSCLC |
| NCT06023589 | non_match |  | Pediatric asthma trial, unrelated to NSCLC |
| NCT06621056 | non_match |  | Asthma exacerbations study, unrelated to NSCLC |
| NCT07320066 | non_match |  | Asthma rehabilitation, unrelated to NSCLC |
| NCT07508280 | non_match |  | Asthma exercise study, unrelated to NSCLC |
| NCT05114096 | non_match |  | Preterm birth study; female only, patient is male |
| NCT05632588 | non_match |  | Near fatal asthma in children, unrelated to NSCLC |
| NCT04763447 | non_match |  | Severe allergic asthma omalizumab trial, unrelated to NSCLC |
| NCT07129616 | non_match |  | Pediatric asthma monitoring, unrelated to NSCLC |
| NCT05999032 | non_match |  | Pediatric asthma program, unrelated to NSCLC |
| NCT03505216 | non_match |  | Pediatric airway cohort, unrelated to NSCLC |
| NCT06837922 | non_match |  | Asthma monoclonal antibody trial, unrelated to NSCLC |
| NCT06902766 | non_match |  | Pediatric asthma digital management, unrelated to NSCLC |
| NCT06236880 | non_match |  | Major depressive disorder trial, unrelated to NSCLC |
| NCT05973851 | non_match |  | Major depressive disorder trial, unrelated to NSCLC |
| NCT07115628 | non_match |  | MDD/TMS trial, unrelated to NSCLC |
| NCT07041073 | non_match |  | MDD neurofeedback trial, unrelated to NSCLC |
| NCT06793397 | non_match |  | MDD psilocybin trial, unrelated to NSCLC |
| NCT06045897 | non_match |  | Psychotic disorders EEG study, unrelated to NSCLC |
| NCT06443216 | non_match |  | MDD sleep modulation, unrelated to NSCLC |
| NCT07528014 | non_match |  | Depressed mood esketamine/TMS, unrelated to NSCLC |
| NCT06780917 | non_match |  | MDD/MCI cognitive assessment, unrelated to NSCLC |
| NCT05480150 | non_match |  | Bipolar/MDD longitudinal study, unrelated to NSCLC |
| NCT07050355 | non_match |  | Post-stroke depression walking trial, unrelated to NSCLC |
| NCT06072898 | non_match |  | Psilocybin depression neuroimaging trial, unrelated to NSCLC |

## p_prostate — Cancer — Prostate cancer, 70M, metastatic CRPC

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension study, unrelated to prostate cancer. |
| NCT07580014 | non_match |  | Glaucoma study, unrelated to prostate cancer. |
| NCT05460416 | non_match |  | Female embryo transfer study, unrelated to prostate cancer. |
| NCT06791668 | non_match |  | Preeclampsia study, female only, unrelated to prostate cancer. |
| NCT06632379 | non_match |  | Postpartum hypertension study, female only, unrelated to prostate cancer. |
| NCT07176260 | non_match |  | Pulmonary hypertension study, unrelated to prostate cancer. |
| NCT06139523 | non_match |  | Pediatric OCT imaging study, unrelated to prostate cancer. |
| NCT04532489 | non_match |  | PET imaging radiotracer study in healthy subjects, not prostate cancer. |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension cohort, unrelated to prostate cancer. |
| NCT07041281 | non_match |  | Pregnancy-associated hypertension, female only, unrelated to prostate cancer. |
| NCT06877234 | non_match |  | Essential hypertension device study, unrelated to prostate cancer. |
| NCT05566002 | non_match |  | Pulmonary hypertension AI evaluation, unrelated to prostate cancer. |
| NCT02770066 | non_match |  | Renovascular hypertension registry, unrelated to prostate cancer. |
| NCT05611268 | non_match |  | Eisenmenger syndrome study, unrelated to prostate cancer. |
| NCT06511479 | non_match |  | Hypertension in Black women, female only, unrelated to prostate cancer. |
| NCT05795335 | non_match |  | HR+ breast cancer CDK4/6 inhibitor study, unrelated to prostate cancer. |
| NCT05056350 | non_match |  | Non-metastatic breast cancer return-to-work study, unrelated to prostate cancer. |
| NCT06188520 | non_match |  | ER+/HER2- advanced breast cancer, female only, unrelated to prostate cancer. |
| NCT07347600 | non_match |  | PIK3CA-mutated HR+/HER2- breast cancer, unrelated to prostate cancer. |
| NCT05216432 | non_match |  | PIK3CA-mutated solid tumors, requires PIK3CA mutation; patient has prostate cancer without this. |
| NCT06123988 | non_match |  | HR+/HER2+/- metastatic breast cancer, female only, unrelated to prostate cancer. |
| NCT06111417 | non_match |  | BRCA screening in breast cancer patients, unrelated to prostate cancer. |
| NCT07285382 | non_match |  | HR+/HER2- advanced breast cancer, female only, unrelated to prostate cancer. |
| NCT06686459 | non_match |  | Invasive breast cancer radiotherapy study, female only, unrelated to prostate cancer. |
| NCT06032390 | non_match |  | Breast cancer mammography screening, female only, unrelated to prostate cancer. |
| NCT03909282 | non_match |  | DCIS breast cancer study, female only, unrelated to prostate cancer. |
| NCT04265937 | non_match |  | Breast cancer genetic susceptibility study, unrelated to prostate cancer. |
| NCT06330064 | non_match |  | Requires biopsy of solid tumors; not prostate cancer specific and no prostate cancer cohort mentioned. |
| NCT07257809 | non_match |  | HER2+ breast cancer T-DM1 thrombocytopenia study, unrelated to prostate cancer. |
| NCT05787834 | non_match |  | Breast/head-neck/thoracic cancer respiratory training, not prostate cancer focused. |
| NCT07591857 | non_match |  | Breast cancer cognitive impairment, female only, unrelated to prostate cancer. |
| NCT07101601 | non_match |  | Advanced breast cancer phase 1 study, not prostate cancer targeted. |
| NCT06906601 | non_match |  | Breast cancer preoperative localization, female only, unrelated to prostate cancer. |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms genetic study, unrelated to prostate cancer. |
| NCT03749980 | non_match |  | Von Hippel-Lindau disease natural history study, unrelated to prostate cancer. |
| NCT01496625 | non_match |  | Retinal disease biorepository, unrelated to prostate cancer. |
| NCT07171905 | non_match |  | VHL disease theranostic study, unrelated to prostate cancer. |
| NCT00001238 | non_match |  | VHL/inherited renal cancer study, unrelated to prostate cancer. |
| NCT05424016 | non_match |  | VHL hemangioblastoma propranolol study, unrelated to prostate cancer. |
| NCT06194669 | non_match |  | VHL renal cell carcinoma pre-malignant study, unrelated to prostate cancer. |
| NCT04924075 | non_match |  | Pheochromocytoma/paraganglioma/VHL study, unrelated to prostate cancer. |
| NCT05955014 | non_match |  | Von Hippel-Lindau disease data collection, unrelated to prostate cancer. |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumor screening, unrelated to prostate cancer. |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumor study, unrelated to prostate cancer. |
| NCT07167329 | non_match |  | VHL belzutifan real-world study, unrelated to prostate cancer. |
| NCT06553339 | non_match |  | VHL/clear cell RCC HS-10516 study, unrelated to prostate cancer. |
| NCT07557225 | non_match |  | CAIX-expressing tumors PET imaging, primarily renal cancer, not prostate cancer. |
| NCT06573723 | non_match |  | Rare disease registry excluding prostate cancer conditions. |
| NCT03050268 | non_match |  | Childhood cancer predisposition study, unrelated to prostate cancer. |
| NCT07405164 | non_match |  | VHL/belzutifan extension study, unrelated to prostate cancer. |
| NCT06951646 | non_match |  | NSCLC trial, not prostate cancer |
| NCT06939127 | non_match |  | NSCLC trial, not prostate cancer |
| NCT07247227 | non_match |  | NSCLC trial, not prostate cancer |
| NCT07510724 | non_match |  | Lung cancer trial, not prostate cancer |
| NCT06467500 | non_match |  | NSCLC trial, not prostate cancer |
| NCT05363319 | non_match |  | NSCLC trial, not prostate cancer |
| NCT05060796 | non_match |  | NSCLC CAR-T trial, not prostate cancer |
| NCT05873686 | match | ✓ | Advanced solid tumor phase 1; metastatic CRPC qualifies |
| NCT03786003 | non_match |  | NSCLC surgical trial, not prostate cancer |
| NCT06730503 | non_match |  | Lung cancer immunotherapy study, not prostate cancer |
| NCT07111520 | non_match |  | NSCLC trial, not prostate cancer |
| NCT06224387 | match | ✓ | Advanced solid tumors phase 1; metastatic CRPC qualifies |
| NCT06055465 | non_match |  | NSCLC neoadjuvant trial, not prostate cancer |
| NCT05234307 | non_match |  | NSCLC trial, not prostate cancer |
| NCT06248606 | non_match |  | KRAS G12C NSCLC trial, not prostate cancer |
| NCT06037733 | non_match |  | Advanced NSCLC radiotherapy trial, not prostate cancer |
| NCT07006727 | non_match |  | SCLC trial, not prostate cancer |
| NCT05600400 | non_match |  | Low/intermediate risk localized prostate cancer; patient is metastatic CRPC |
| NCT07450599 | non_match |  | High-risk localized prostate cancer; patient is metastatic CRPC |
| NCT06613100 | non_match |  | Neoadjuvant pre-prostatectomy; patient has metastatic CRPC |
| NCT06449781 | non_match |  | Post-radical treatment adjuvant; patient has metastatic CRPC |
| NCT04992728 | non_match |  | MRI detection/monitoring; requires planned prostatectomy, not applicable |
| NCT03802851 | non_match |  | LUTS/HoLEP pre-radiation; not metastatic CRPC treatment |
| NCT06392737 | non_match |  | Prostate biopsy diagnostic study, not treatment for mCRPC |
| NCT07180381 | non_match |  | PSA screening/biopsy study, not metastatic CRPC treatment |
| NCT05019846 | non_match |  | Intermediate-risk localized prostate cancer; patient is metastatic CRPC |
| NCT07427043 | non_match |  | Prostatectomy analgesia study; patient has metastatic CRPC |
| NCT06288113 | non_match |  | Requires prior 177Lu-PSMA-617 therapy which patient has not had |
| NCT06756334 | match | ✓ | PSMA PET imaging in prostate cancer; patient has mCRPC, no clear exclusion |
| NCT06773598 | non_match |  | Prostate MRI/biopsy diagnostic study; not applicable to mCRPC |
| NCT05313815 | non_match |  | High-risk localized M0 prostate cancer; patient is metastatic |
| NCT06617923 | non_match |  | Ovarian cancer trial; wrong disease and sex |
| NCT06842524 | non_match |  | PCOS trial; wrong disease and sex |
| NCT06693596 | non_match |  | Adnexal mass in young females; wrong disease and sex |
| NCT05444270 | non_match |  | Recurrent epithelial ovarian cancer; wrong disease and sex |
| NCT06775470 | non_match |  | Ovarian cancer BRCA study; wrong disease and sex |
| NCT05470920 | non_match |  | Ovarian/pancreatic cancer genetic testing; wrong disease |
| NCT07303894 | non_match |  | Ovarian cancer trial; wrong disease and sex |
| NCT06564428 | non_match |  | Hereditary ovarian cancer; wrong disease and sex |
| NCT07129434 | non_match |  | PCOS/obesity in mothers; wrong disease and sex |
| NCT06856499 | non_match |  | BRCA/HRD ovarian cancer; wrong disease and sex |
| NCT06305299 | non_match |  | B7-H3 CAR-T for ovarian cancer; wrong disease and sex |
| NCT07138222 | non_match |  | Melanoma trial; wrong disease |
| NCT06709872 | non_match |  | Stage I ovarian cancer; wrong disease and sex |
| NCT05502016 | non_match |  | Type 2 diabetes education; wrong disease |
| NCT06852950 | non_match |  | Diabetes glucose monitoring; wrong disease |
| NCT06842108 | non_match |  | Type 2 diabetes cardiopulmonary study; wrong disease |
| NCT07036796 | non_match |  | Diabetic peripheral neuropathy; wrong disease |
| NCT06572345 | non_match |  | Pediatric obesity/T2DM; wrong disease and age |
| NCT06337812 | non_match |  | T2DM with heart failure; wrong disease |
| NCT07196371 | non_match |  | Type 2 diabetes trial, not prostate cancer; age limit 64 excludes 70M |
| NCT06115265 | non_match |  | Type 2 diabetes/cardiovascular diet trial, not prostate cancer |
| NCT06180837 | non_match |  | Sleep/cardiometabolic study, not prostate cancer; age limit 45 |
| NCT06798181 | non_match |  | Type 2 diabetes neuropathic pain study, not prostate cancer |
| NCT07187830 | non_match |  | CKD/Type 2 diabetes semaglutide trial, not prostate cancer |
| NCT05822544 | non_match |  | Healthy subjects only; patient has active cancer |
| NCT06080425 | non_match |  | Type 2 diabetes lifestyle trial, not prostate cancer |
| NCT02836808 | non_match |  | Type 2 diabetes management trial, not prostate cancer |
| NCT07216508 | non_match |  | Post-liver transplant glycemic control, not prostate cancer |
| NCT05539196 | non_match |  | Parkinson's disease pallidotomy registry, not prostate cancer |
| NCT06098612 | non_match |  | Parkinson's disease PET imaging, not prostate cancer |
| NCT07630545 | non_match |  | Parkinson's disease healthy volunteer study, not prostate cancer |
| NCT06467695 | non_match |  | Parkinson's disease/depression tDCS trial, not prostate cancer |
| NCT06835595 | non_match |  | Parkinson's disease TMS biomarker study, not prostate cancer |
| NCT06133283 | non_match |  | Parkinson's disease exercise/VR trial, not prostate cancer |
| NCT04650932 | non_match |  | Parkinson's disease DBS trial, not prostate cancer |
| NCT03551392 | non_match |  | Parkinson's disease/aging NIR stimulation, not prostate cancer |
| NCT06490809 | non_match |  | Parkinson's disease physiotherapy trial, not prostate cancer |
| NCT06295263 | non_match |  | Parkinson's disease AI diagnosis trial, not prostate cancer |
| NCT07157735 | non_match |  | Parkinson's disease anti-inflammatory trial, not prostate cancer |
| NCT05843084 | non_match |  | Parkinson's disease DBS/MRI study, not prostate cancer |
| NCT06777134 | non_match |  | Multiple sclerosis pelvic floor study; female only, not prostate cancer |
| NCT07353216 | non_match |  | Relapsing multiple sclerosis trial, not prostate cancer |
| NCT06394310 | non_match |  | Multiple sclerosis dry needling trial, not prostate cancer |
| NCT06920524 | non_match |  | Spasticity/stroke botulinum toxin trial, not prostate cancer |
| NCT04721717 | non_match |  | Paralysis/spinal cord injury writing workshop, not prostate cancer |
| NCT04047628 | non_match |  | Relapsing MS stem cell transplant trial, not prostate cancer |
| NCT05849467 | non_match |  | Multiple sclerosis/PML imaging study, not prostate cancer |
| NCT04634994 | non_match |  | Progressive MS synaptic density PET study, not prostate cancer |
| NCT07137624 | non_match |  | Multiple sclerosis gait intervention trial, not prostate cancer |
| NCT07492667 | non_match |  | Multiple sclerosis diagnostic criteria study, not prostate cancer |
| NCT07461987 | non_match |  | Multiple sclerosis exercise trial; female only, not prostate cancer |
| NCT07355387 | non_match |  | Multiple sclerosis balance intervention, not prostate cancer |
| NCT02989298 | non_match |  | ESRD peritoneal dialysis registry, not prostate cancer |
| NCT04741646 | non_match |  | Pediatric CKD phosphate binder trial, not prostate cancer |
| NCT01531257 | non_match |  | Kidney transplant monitoring study, not prostate cancer |
| NCT04654000 | non_match |  | Calciphylaxis hemodialysis trial, not prostate cancer |
| NCT05465044 | non_match |  | ESRD hemodialysis veterans trial, not prostate cancer |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis trial, not prostate cancer |
| NCT07206524 | non_match |  | Hemodialysis magnesium/dialysate trial, not prostate cancer |
| NCT07241390 | non_match |  | ASCVD/CKD cardiovascular outcomes trial, not prostate cancer |
| NCT05753020 | non_match |  | Advanced CKD decision-making tool study, not prostate cancer |
| NCT03836482 | non_match |  | Heart failure/renal selective cytopheretic device, not prostate cancer |
| NCT06572215 | non_match |  | Sickle cell nephropathy/kidney donation study, not prostate cancer |
| NCT06677437 | non_match |  | Kidney transplant endovascular preparation, not prostate cancer |
| NCT05858437 | non_match |  | Pediatric CKD propionic acid study, not prostate cancer |
| NCT06360380 | non_match |  | Heart failure fluid overload device trial, not prostate cancer |
| NCT06400927 | non_match |  | Heart failure AI virtual assistant trial, not prostate cancer |
| NCT05146336 | non_match |  | Septic shock/critical care CytoSorb registry, not prostate cancer |
| NCT05636176 | non_match |  | Heart failure with preserved EF ziltivekimab trial, not prostate cancer |
| NCT04237701 | non_match |  | Heart failure registry; unrelated to prostate cancer |
| NCT05486000 | non_match |  | Left heart failure device trial; unrelated to prostate cancer |
| NCT07318103 | non_match |  | Heart failure fluid retention trial; unrelated to prostate cancer |
| NCT07385417 | non_match |  | Atrial fibrillation/HFpEF trial; unrelated to prostate cancer |
| NCT06937827 | non_match |  | HFpEF readmission trial; unrelated to prostate cancer |
| NCT04441203 | non_match |  | Chronic heart failure self-management trial; unrelated to prostate cancer |
| NCT07489105 | non_match |  | Heart failure yoga trial; unrelated to prostate cancer |
| NCT05582044 | non_match |  | HFpEF exercise trial; unrelated to prostate cancer |
| NCT06023589 | non_match |  | Pediatric asthma trial; unrelated to prostate cancer |
| NCT06621056 | non_match |  | Asthma exacerbations study; unrelated to prostate cancer |
| NCT07320066 | non_match |  | Asthma rehabilitation trial; unrelated to prostate cancer |
| NCT07508280 | non_match |  | Asthma exercise trial; unrelated to prostate cancer |
| NCT05114096 | non_match |  | Preterm birth trial; female-only, unrelated to prostate cancer |
| NCT05632588 | non_match |  | Near fatal asthma in children; unrelated to prostate cancer |
| NCT04763447 | non_match |  | Severe allergic asthma trial; unrelated to prostate cancer |
| NCT07129616 | non_match |  | Pediatric asthma monitoring; unrelated to prostate cancer |
| NCT05999032 | non_match |  | Pediatric asthma program; unrelated to prostate cancer |
| NCT03505216 | non_match |  | Pediatric respiratory cohort; unrelated to prostate cancer |
| NCT06837922 | non_match |  | Asthma monoclonal antibody trial; unrelated to prostate cancer |
| NCT06902766 | non_match |  | Pediatric asthma digital management; unrelated to prostate cancer |
| NCT06236880 | non_match |  | Major depressive disorder trial; unrelated to prostate cancer |
| NCT05973851 | non_match |  | Major depressive disorder pharmacological trial; unrelated to prostate cancer |
| NCT07115628 | non_match |  | MDD dTMS trial; unrelated to prostate cancer |
| NCT07041073 | non_match |  | MDD neurofeedback trial; unrelated to prostate cancer |
| NCT06793397 | non_match |  | MDD psilocybin trial; unrelated to prostate cancer |
| NCT06045897 | non_match |  | Psychotic disorders EEG study; unrelated to prostate cancer |
| NCT06443216 | non_match |  | MDD sleep modulation trial; unrelated to prostate cancer |
| NCT07528014 | non_match |  | Depressed mood assessment trial; unrelated to prostate cancer |
| NCT06780917 | non_match |  | MDD/MCI cognitive assessment; unrelated to prostate cancer |
| NCT05480150 | non_match |  | Bipolar/MDD longitudinal study; unrelated to prostate cancer |
| NCT07050355 | non_match |  | Post-stroke depression trial; unrelated to prostate cancer |
| NCT06072898 | non_match |  | Psilocybin depression trial; unrelated to prostate cancer |

## p_ovarian — Cancer — Ovarian cancer, 58F, BRCA+, stage III

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension study, unrelated to ovarian cancer. |
| NCT07580014 | non_match |  | Glaucoma/ocular study, unrelated to ovarian cancer. |
| NCT05460416 | non_match |  | Embryo transfer/preeclampsia prevention, unrelated to ovarian cancer. |
| NCT06791668 | non_match |  | Severe preeclampsia treatment, unrelated to ovarian cancer. |
| NCT06632379 | non_match |  | Postpartum cardiovascular risk, unrelated to ovarian cancer. |
| NCT07176260 | non_match |  | Pulmonary hypertension study, unrelated to ovarian cancer. |
| NCT06139523 | non_match |  | Pediatric OCT retinal imaging, unrelated to ovarian cancer. |
| NCT04532489 | non_match |  | PET imaging radiotracer in normal subjects, not ovarian cancer. |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension registry, unrelated to ovarian cancer. |
| NCT07041281 | non_match |  | Pregnancy-associated hypertension, unrelated to ovarian cancer. |
| NCT06877234 | non_match |  | Essential hypertension treatment, unrelated to ovarian cancer. |
| NCT05566002 | non_match |  | AI evaluation of pulmonary hypertension, unrelated to ovarian cancer. |
| NCT02770066 | non_match |  | Renovascular hypertension registry, unrelated to ovarian cancer. |
| NCT05611268 | non_match |  | Eisenmenger syndrome trial, unrelated to ovarian cancer. |
| NCT06511479 | non_match |  | Mindfulness for hypertension in Black women, unrelated to ovarian cancer. |
| NCT05795335 | non_match |  | HR+ breast cancer CDK4/6 inhibitor study, not ovarian cancer. |
| NCT05056350 | non_match |  | Breast cancer return-to-work coaching, not ovarian cancer. |
| NCT06188520 | non_match |  | ER+ HER2- advanced breast cancer trial, not ovarian cancer. |
| NCT07347600 | non_match |  | PIK3CA-mutated HR+/HER2- breast cancer, not ovarian cancer. |
| NCT05216432 | ambiguous |  | PIK3CA mutation solid tumors; ovarian cancer possible but PIK3CA mutation not stated. |
| NCT06123988 | non_match |  | HR+ advanced breast cancer lifestyle intervention, not ovarian cancer. |
| NCT06111417 | non_match |  | BRCA screening test study for breast cancer patients only. |
| NCT07285382 | non_match |  | HR+ HER2- advanced breast cancer trial, not ovarian cancer. |
| NCT06686459 | non_match |  | Invasive breast cancer radiotherapy study, not ovarian cancer. |
| NCT06032390 | non_match |  | Breast cancer mammography screening trial, not ovarian cancer. |
| NCT03909282 | non_match |  | DCIS breast cancer surgical trial, not ovarian cancer. |
| NCT04265937 | non_match |  | Breast cancer genetic susceptibility study, not ovarian cancer. |
| NCT06330064 | ambiguous |  | Recurrent/metastatic solid tumors; ovarian cancer may qualify but unclear biomarker requirement. |
| NCT07257809 | non_match |  | HER2+ breast cancer T-DM1 thrombocytopenia study, not ovarian cancer. |
| NCT05787834 | non_match |  | Breast/other cancer respiratory muscle training, not specifically ovarian cancer. |
| NCT07591857 | non_match |  | Cognitive impairment in breast cancer patients, not ovarian cancer. |
| NCT07101601 | non_match |  | Advanced breast cancer phase 1 study, not ovarian cancer. |
| NCT06906601 | non_match |  | Breast surgery preoperative localization study, not ovarian cancer. |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms genetic study, unrelated to ovarian cancer. |
| NCT03749980 | non_match |  | Von Hippel-Lindau disease registry, unrelated to ovarian cancer. |
| NCT01496625 | non_match |  | Retinal disease biorepository, unrelated to ovarian cancer. |
| NCT07171905 | non_match |  | VHL disease carbonic anhydrase IX study, unrelated to ovarian cancer. |
| NCT00001238 | non_match |  | VHL renal/urologic malignancy study, unrelated to ovarian cancer. |
| NCT05424016 | non_match |  | VHL CNS hemangioblastoma propranolol trial, unrelated to ovarian cancer. |
| NCT06194669 | non_match |  | VHL pre-malignant kidney study, unrelated to ovarian cancer. |
| NCT04924075 | non_match |  | Pheochromocytoma/paraganglioma/VHL belzutifan study, not ovarian cancer. |
| NCT05955014 | non_match |  | VHL disease data collection, unrelated to ovarian cancer. |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumor screening, unrelated to ovarian cancer. |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumor study, unrelated to ovarian cancer. |
| NCT07167329 | non_match |  | VHL belzutifan real-world study, unrelated to ovarian cancer. |
| NCT06553339 | non_match |  | VHL/clear cell RCC HIF-2α inhibitor study, not ovarian cancer. |
| NCT07557225 | non_match |  | CAIX PET imaging for ccRCC/VHL tumors, not ovarian cancer. |
| NCT06573723 | non_match |  | Rare disease registry including VHL but not ovarian cancer. |
| NCT03050268 | non_match |  | Childhood cancer predisposition study, not adult ovarian cancer. |
| NCT07405164 | non_match |  | VHL belzutifan extension study, unrelated to ovarian cancer. |
| NCT06951646 | non_match |  | NSCLC trial, completely different disease from ovarian cancer |
| NCT06939127 | non_match |  | NSCLC neoadjuvant trial, not ovarian cancer |
| NCT07247227 | non_match |  | NSCLC trial, not ovarian cancer |
| NCT07510724 | non_match |  | Lung cancer trial, not ovarian cancer |
| NCT06467500 | non_match |  | NSCLC trial, not relevant to ovarian cancer |
| NCT05363319 | non_match |  | NSCLC observational study, not ovarian cancer |
| NCT05060796 | non_match |  | EGFR CAR-T for NSCLC, not ovarian cancer |
| NCT05873686 | match | ✓ | Advanced solid tumor phase 1; ovarian cancer qualifies, no clear exclusion |
| NCT03786003 | non_match |  | NSCLC surgical trial, not ovarian cancer |
| NCT06730503 | non_match |  | NSCLC immunotherapy biomarker study, not ovarian cancer |
| NCT07111520 | non_match |  | NSCLC trial, not ovarian cancer |
| NCT06224387 | match | ✓ | Solid tumor dose escalation; ovarian cancer patient may qualify |
| NCT06055465 | non_match |  | Resectable NSCLC neoadjuvant trial, not ovarian cancer |
| NCT05234307 | non_match |  | NSCLC-specific trial, not ovarian cancer |
| NCT06248606 | non_match |  | KRAS G12C NSCLC with brain mets, not ovarian cancer |
| NCT06037733 | non_match |  | Advanced NSCLC radiotherapy trial, not ovarian cancer |
| NCT07006727 | non_match |  | SCLC trial, not ovarian cancer |
| NCT05600400 | non_match |  | Prostate cancer trial, wrong disease and sex |
| NCT07450599 | non_match |  | Prostate cancer trial, male only, wrong disease |
| NCT06613100 | non_match |  | Prostate cancer trial, male only, wrong disease |
| NCT06449781 | non_match |  | Prostate cancer trial, male only, wrong disease |
| NCT04992728 | non_match |  | Prostate cancer imaging, male only, wrong disease |
| NCT03802851 | non_match |  | Prostate cancer LUTS trial, wrong disease |
| NCT06392737 | non_match |  | Prostate cancer biopsy trial, male only |
| NCT07180381 | non_match |  | Prostate cancer imaging trial, male only |
| NCT05019846 | non_match |  | Prostate cancer radiotherapy trial, male only |
| NCT07427043 | non_match |  | Prostatectomy analgesia trial, male only |
| NCT06288113 | non_match |  | mCRPC prostate cancer trial, male only |
| NCT06756334 | non_match |  | Prostate cancer imaging trial, male only |
| NCT06773598 | non_match |  | Prostate cancer MRI trial, wrong disease |
| NCT05313815 | non_match |  | High-risk prostate cancer RT trial, male only |
| NCT06617923 | match | ✓ | Ovarian cancer PARP inhibitor trial; BRCA+ patient eligible |
| NCT06842524 | non_match |  | PCOS trial, not ovarian cancer |
| NCT06693596 | non_match |  | Adnexal mass in patients ≤20 years old; patient is 58 |
| NCT05444270 | match | ✓ | Recurrent epithelial ovarian cancer; stage III patient relevant |
| NCT06775470 | match | ✓ | Ovarian cancer with BRCA testing; BRCA+ patient fits |
| NCT05470920 | match | ✓ | Epithelial ovarian cancer genetic testing decision aid; patient eligible |
| NCT07303894 | non_match |  | First-line chemotherapy required; patient already had carboplatin/paclitaxel |
| NCT06564428 | match | ✓ | Hereditary ovarian cancer cohort with germline mutations; BRCA+ patient fits |
| NCT07129434 | non_match |  | PCOS and obesity maternal study, not ovarian cancer |
| NCT06856499 | match | ✓ | BRCA/HRD platinum-resistant ovarian cancer; BRCA+ patient relevant |
| NCT06305299 | match | ✓ | Ovarian cancer CAR-T trial; female, ≥18, no clear exclusion |
| NCT07138222 | non_match |  | Melanoma trial, different disease entirely |
| NCT06709872 | non_match |  | Stage I ovarian cancer only; patient is stage III |
| NCT05502016 | non_match |  | Type 2 diabetes self-management, unrelated disease |
| NCT06852950 | non_match |  | Type 2 diabetes CGM study, unrelated disease |
| NCT06842108 | non_match |  | Type 2 diabetes cardiopulmonary study, unrelated disease |
| NCT07036796 | non_match |  | Diabetic peripheral neuropathy trial, unrelated disease |
| NCT06572345 | non_match |  | Pediatric obesity/T2DM trial, age 12-17 only |
| NCT06337812 | non_match |  | T2DM with HFpEF fiber supplement trial, unrelated disease |
| NCT07196371 | non_match |  | Type 2 diabetes trial, not ovarian cancer. |
| NCT06115265 | non_match |  | Type 2 diabetes/diet trial, not ovarian cancer. |
| NCT06180837 | non_match |  | Cardiometabolic/sleep study, not ovarian cancer. |
| NCT06798181 | non_match |  | Neuropathic pain in diabetes, not ovarian cancer. |
| NCT07187830 | non_match |  | CKD with T2DM trial, not ovarian cancer. |
| NCT05822544 | non_match |  | Healthy subjects Phase 1 PK study, not ovarian cancer. |
| NCT06080425 | non_match |  | Type 2 diabetes intervention, not ovarian cancer. |
| NCT02836808 | non_match |  | Type 2 diabetes care model, not ovarian cancer. |
| NCT07216508 | non_match |  | Liver transplant glycemic control, not ovarian cancer. |
| NCT05539196 | non_match |  | Parkinson's disease registry, not ovarian cancer. |
| NCT06098612 | non_match |  | Parkinson's disease PET imaging, not ovarian cancer. |
| NCT07630545 | non_match |  | Parkinson's disease healthy volunteer study, not ovarian cancer. |
| NCT06467695 | non_match |  | Parkinson's disease tDCS trial, not ovarian cancer. |
| NCT06835595 | non_match |  | Parkinson's disease TMS biomarker study, not ovarian cancer. |
| NCT06133283 | non_match |  | Parkinson's disease exercise/VR trial, not ovarian cancer. |
| NCT04650932 | non_match |  | Parkinson's disease DBS trial, not ovarian cancer. |
| NCT03551392 | non_match |  | Aging/Parkinson's NIR stimulation, not ovarian cancer. |
| NCT06490809 | non_match |  | Parkinson's disease physiotherapy, not ovarian cancer. |
| NCT06295263 | non_match |  | Parkinson's disease AI diagnosis, not ovarian cancer. |
| NCT07157735 | non_match |  | Parkinson's disease anti-inflammatory trial, not ovarian cancer. |
| NCT05843084 | non_match |  | Parkinson's disease DBS MRI study, not ovarian cancer. |
| NCT06777134 | non_match |  | Multiple sclerosis pelvic floor study, not ovarian cancer. |
| NCT07353216 | non_match |  | Relapsing multiple sclerosis trial, not ovarian cancer. |
| NCT06394310 | non_match |  | Multiple sclerosis spasticity trial, not ovarian cancer. |
| NCT06920524 | non_match |  | Stroke/spasticity botulinum toxin trial, not ovarian cancer. |
| NCT04721717 | non_match |  | Paralysis writing workshop, not ovarian cancer. |
| NCT04047628 | non_match |  | Relapsing multiple sclerosis HSCT trial, not ovarian cancer. |
| NCT05849467 | non_match |  | Multiple sclerosis/PML imaging study, not ovarian cancer. |
| NCT04634994 | non_match |  | Progressive multiple sclerosis PET study, not ovarian cancer. |
| NCT07137624 | non_match |  | Multiple sclerosis gait intervention, not ovarian cancer. |
| NCT07492667 | non_match |  | Multiple sclerosis diagnostic criteria study, not ovarian cancer. |
| NCT07461987 | non_match |  | Multiple sclerosis exercise trial, not ovarian cancer. |
| NCT07355387 | non_match |  | Multiple sclerosis balance intervention, not ovarian cancer. |
| NCT02989298 | non_match |  | ESRD peritoneal dialysis registry, not ovarian cancer. |
| NCT04741646 | non_match |  | Pediatric CKD phosphate binder trial, not ovarian cancer. |
| NCT01531257 | non_match |  | Kidney transplant rejection monitoring, not ovarian cancer. |
| NCT04654000 | non_match |  | Calciphylaxis hemodialysis trial, not ovarian cancer. |
| NCT05465044 | non_match |  | ESRD hemodialysis veterans trial, not ovarian cancer. |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis trial, not ovarian cancer. |
| NCT07206524 | non_match |  | Hemodialysis magnesium dialysate trial, not ovarian cancer. |
| NCT07241390 | non_match |  | ASCVD/CKD cardiovascular outcomes trial, not ovarian cancer. |
| NCT05753020 | non_match |  | Advanced CKD pilot decision tool, not ovarian cancer. |
| NCT03836482 | non_match |  | Heart failure/SCD device trial, not ovarian cancer. |
| NCT06572215 | non_match |  | Sickle cell/kidney function study, not ovarian cancer. |
| NCT06677437 | non_match |  | Kidney transplant endovascular prep, not ovarian cancer. |
| NCT05858437 | non_match |  | Pediatric CKD propionic acid study, not ovarian cancer. |
| NCT06360380 | non_match |  | Heart failure fluid overload device trial, not ovarian cancer. |
| NCT06400927 | non_match |  | Heart failure AI virtual assistant trial, not ovarian cancer. |
| NCT05146336 | non_match |  | Septic shock CytoSorb registry, not ovarian cancer. |
| NCT05636176 | non_match |  | Heart failure ziltivekimab trial, not ovarian cancer. |
| NCT04237701 | non_match |  | Heart failure registry, completely unrelated to ovarian cancer. |
| NCT05486000 | non_match |  | Left heart failure device trial, unrelated to ovarian cancer. |
| NCT07318103 | non_match |  | Heart failure fluid retention trial, unrelated to ovarian cancer. |
| NCT07385417 | non_match |  | Atrial fibrillation/HFpEF trial, unrelated to ovarian cancer. |
| NCT06937827 | non_match |  | HFpEF readmission study, unrelated to ovarian cancer. |
| NCT04441203 | non_match |  | Chronic heart failure self-management trial, unrelated to ovarian cancer. |
| NCT07489105 | non_match |  | Yoga for heart failure cognition, unrelated to ovarian cancer. |
| NCT05582044 | non_match |  | HFpEF exercise study, unrelated to ovarian cancer. |
| NCT06023589 | non_match |  | Pediatric asthma trial, unrelated to ovarian cancer. |
| NCT06621056 | non_match |  | Asthma exacerbations cohort, unrelated to ovarian cancer. |
| NCT07320066 | non_match |  | Asthma rehabilitation trial, unrelated to ovarian cancer. |
| NCT07508280 | non_match |  | Asthma exercise trial, unrelated to ovarian cancer. |
| NCT05114096 | non_match |  | Preterm birth/pregnancy trial; patient is not pregnant. |
| NCT05632588 | non_match |  | Pediatric near-fatal asthma, unrelated to ovarian cancer. |
| NCT04763447 | non_match |  | Severe allergic asthma omalizumab trial, unrelated to ovarian cancer. |
| NCT07129616 | non_match |  | Pediatric asthma remote monitoring, unrelated to ovarian cancer. |
| NCT05999032 | non_match |  | Pediatric asthma program, unrelated to ovarian cancer. |
| NCT03505216 | non_match |  | Pediatric airway cohort, unrelated to ovarian cancer. |
| NCT06837922 | non_match |  | Asthma monoclonal antibody trial, unrelated to ovarian cancer. |
| NCT06902766 | non_match |  | Pediatric asthma digital management, unrelated to ovarian cancer. |
| NCT06236880 | non_match |  | Major depressive disorder trial, unrelated to ovarian cancer. |
| NCT05973851 | non_match |  | Major depressive disorder pharmacological trial, unrelated to ovarian cancer. |
| NCT07115628 | non_match |  | MDD/ECT trial, unrelated to ovarian cancer. |
| NCT07041073 | non_match |  | MDD neurofeedback trial, unrelated to ovarian cancer. |
| NCT06793397 | non_match |  | MDD psilocybin trial, unrelated to ovarian cancer. |
| NCT06045897 | non_match |  | Psychotic disorders EEG study, unrelated to ovarian cancer. |
| NCT06443216 | non_match |  | MDD sleep modulation trial, unrelated to ovarian cancer. |
| NCT07528014 | non_match |  | Depressed mood treatment trial, unrelated to ovarian cancer. |
| NCT06780917 | non_match |  | MDD/MCI cognitive assessment, unrelated to ovarian cancer. |
| NCT05480150 | non_match |  | Bipolar/MDD longitudinal study, unrelated to ovarian cancer. |
| NCT07050355 | non_match |  | Post-stroke depression/walking trial, unrelated to ovarian cancer. |
| NCT06072898 | non_match |  | Psilocybin for depression neuroimaging trial, unrelated to ovarian cancer. |

## p_t2d — Common — Type 2 diabetes, 55F, HbA1c 8.2

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension study, not type 2 diabetes. |
| NCT07580014 | non_match |  | Glaucoma study, not type 2 diabetes. |
| NCT05460416 | non_match |  | Frozen embryo transfer/preeclampsia prevention, not diabetes. |
| NCT06791668 | non_match |  | Severe preeclampsia/magnesium sulphate study, not diabetes. |
| NCT06632379 | non_match |  | Postpartum hypertensive disorders study, not type 2 diabetes. |
| NCT07176260 | non_match |  | Pre-capillary pulmonary hypertension study, not diabetes. |
| NCT06139523 | non_match |  | Pediatric OCT retinal imaging study, not diabetes. |
| NCT04532489 | non_match |  | PET imaging radiotracer in normal subjects, not diabetes. |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension cohort, not diabetes. |
| NCT07041281 | non_match |  | Pregnancy-associated hypertension study, not diabetes. |
| NCT06877234 | non_match |  | Essential hypertension ultrasonic nerve ablation, not diabetes. |
| NCT05566002 | non_match |  | Pulmonary hypertension AI evaluation, not diabetes. |
| NCT02770066 | non_match |  | Renovascular hypertension/renal angioplasty registry, not diabetes. |
| NCT05611268 | non_match |  | Eisenmenger syndrome study, not diabetes. |
| NCT06511479 | non_match |  | Hypertension in Black women mindfulness study; requires Jackson Heart Study participant, not diabetes trial. |
| NCT05795335 | non_match |  | Breast cancer CDK4/6 inhibitor study, not diabetes. |
| NCT05056350 | non_match |  | Breast cancer return-to-work coaching, not diabetes. |
| NCT06188520 | non_match |  | ER+ HER2- advanced breast cancer trial, not diabetes. |
| NCT07347600 | non_match |  | PIK3CA-mutated HR+/HER2- breast cancer study, not diabetes. |
| NCT05216432 | non_match |  | PI3Kα inhibitor for PIK3CA-mutated solid tumors, not diabetes. |
| NCT06123988 | non_match |  | HR+ advanced breast cancer fasting/exercise study, not diabetes. |
| NCT06111417 | non_match |  | BRCA1/2 screening for breast cancer, not diabetes. |
| NCT07285382 | non_match |  | HR+/HER2- advanced breast cancer CDK4/6 inhibitor trial, not diabetes. |
| NCT06686459 | non_match |  | Invasive breast cancer radiotherapy study, not diabetes. |
| NCT06032390 | non_match |  | AI mammography screening for breast cancer, not diabetes. |
| NCT03909282 | non_match |  | DCIS breast cancer surgical study, not diabetes. |
| NCT04265937 | non_match |  | Breast cancer genetic susceptibility screening, not diabetes. |
| NCT06330064 | non_match |  | Solid tumor (I-DXd) oncology study, not diabetes. |
| NCT07257809 | non_match |  | Breast cancer T-DM1 thrombocytopenia study, not diabetes. |
| NCT05787834 | non_match |  | Respiratory muscle training during cancer chemotherapy, not diabetes. |
| NCT07591857 | non_match |  | Cancer-related cognitive impairment in breast cancer, not diabetes. |
| NCT07101601 | non_match |  | Advanced breast cancer phase 1 drug study, not diabetes. |
| NCT06906601 | non_match |  | Breast surgery magnetic tracking study, not diabetes. |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms genetic study, not diabetes. |
| NCT03749980 | non_match |  | Von Hippel-Lindau disease registry, not diabetes. |
| NCT01496625 | non_match |  | Retinal disease biorepository, not diabetes. |
| NCT07171905 | non_match |  | VHL disease carbonic anhydrase IX study, not diabetes. |
| NCT00001238 | non_match |  | VHL/kidney cancer genetics study, not diabetes. |
| NCT05424016 | non_match |  | VHL hemangioblastoma propranolol trial, not diabetes. |
| NCT06194669 | non_match |  | VHL kidney tubule somatic mutation study, not diabetes. |
| NCT04924075 | non_match |  | Pheochromocytoma/paraganglioma belzutifan study, not diabetes. |
| NCT05955014 | non_match |  | Von Hippel-Lindau disease data collection, not diabetes. |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumor screening, not diabetes. |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumor study, not diabetes. |
| NCT07167329 | non_match |  | VHL belzutifan real-world study, not diabetes. |
| NCT06553339 | non_match |  | VHL/clear cell RCC phase 1 drug study, not diabetes. |
| NCT07557225 | non_match |  | CAIX-expressing tumor PET imaging study, not diabetes. |
| NCT06573723 | non_match |  | Rare disease registry; does not include type 2 diabetes. |
| NCT03050268 | non_match |  | Childhood cancer predisposition genetics study, not diabetes. |
| NCT07405164 | non_match |  | VHL disease belzutifan extension study, not diabetes. |
| NCT06951646 | non_match |  | NSCLC trial, patient has type 2 diabetes not lung cancer |
| NCT06939127 | non_match |  | NSCLC trial, patient has type 2 diabetes not lung cancer |
| NCT07247227 | non_match |  | NSCLC trial, patient has type 2 diabetes not lung cancer |
| NCT07510724 | non_match |  | Lung cancer trial, patient has type 2 diabetes |
| NCT06467500 | non_match |  | NSCLC trial, patient has type 2 diabetes not lung cancer |
| NCT05363319 | non_match |  | NSCLC observational trial, wrong disease |
| NCT05060796 | non_match |  | NSCLC CAR-T trial, wrong disease |
| NCT05873686 | non_match |  | Advanced solid tumor trial, patient has T2DM not cancer |
| NCT03786003 | non_match |  | NSCLC surgical trial, wrong disease |
| NCT06730503 | non_match |  | Lung cancer immunotherapy trial, wrong disease |
| NCT07111520 | non_match |  | NSCLC trial, wrong disease |
| NCT06224387 | non_match |  | Solid tumor trial, patient has T2DM not cancer |
| NCT06055465 | non_match |  | NSCLC neoadjuvant trial, wrong disease |
| NCT05234307 | non_match |  | NSCLC trial, wrong disease |
| NCT06248606 | non_match |  | NSCLC KRAS trial, wrong disease |
| NCT06037733 | non_match |  | Advanced NSCLC radiotherapy trial, wrong disease |
| NCT07006727 | non_match |  | SCLC trial, wrong disease |
| NCT05600400 | non_match |  | Prostate cancer trial; wrong disease and male-only |
| NCT07450599 | non_match |  | Prostate cancer trial; wrong disease and male-only |
| NCT06613100 | non_match |  | Prostate cancer trial; wrong disease and male-only |
| NCT06449781 | non_match |  | Prostate cancer trial; wrong disease and male-only |
| NCT04992728 | non_match |  | Prostate cancer imaging trial; wrong disease and male-only |
| NCT03802851 | non_match |  | Prostate cancer/LUTS trial, wrong disease |
| NCT06392737 | non_match |  | Prostate cancer biopsy trial; wrong disease and male-only |
| NCT07180381 | non_match |  | Prostate cancer screening trial; wrong disease and male-only |
| NCT05019846 | non_match |  | Prostate cancer radiotherapy trial; wrong disease and male-only |
| NCT07427043 | non_match |  | Prostate surgery analgesia trial; male-only, wrong disease |
| NCT06288113 | non_match |  | mCRPC trial; wrong disease and male-only |
| NCT06756334 | non_match |  | Prostate cancer imaging trial; wrong disease and male-only |
| NCT06773598 | non_match |  | Prostate cancer MRI trial, wrong disease |
| NCT05313815 | non_match |  | Prostate cancer radiotherapy trial; wrong disease and male-only |
| NCT06617923 | non_match |  | Ovarian cancer trial, wrong disease |
| NCT06842524 | non_match |  | PCOS trial, patient has T2DM not PCOS |
| NCT06693596 | non_match |  | Adnexal mass in patients aged ≤20; patient is 55 |
| NCT05444270 | non_match |  | Epithelial ovarian cancer trial, wrong disease |
| NCT06775470 | non_match |  | Ovarian cancer BRCA study, wrong disease |
| NCT05470920 | non_match |  | Ovarian/pancreatic cancer genetic testing trial, wrong disease |
| NCT07303894 | non_match |  | Ovarian cancer thrombin trial, wrong disease |
| NCT06564428 | non_match |  | Hereditary ovarian cancer cohort study, wrong disease |
| NCT07129434 | non_match |  | PCOS and obesity mother-infant study, wrong disease |
| NCT06856499 | non_match |  | Ovarian cancer PARP inhibitor trial, wrong disease |
| NCT06305299 | non_match |  | Ovarian cancer CAR-T trial, wrong disease |
| NCT07138222 | non_match |  | Melanoma trial, wrong disease |
| NCT06709872 | non_match |  | Ovarian cancer diagnostic trial, wrong disease |
| NCT05502016 | match | ✓ | T2DM self-management trial; patient meets HbA1c and age criteria |
| NCT06852950 | match | ✓ | T2DM outpatient diabetes management trial; patient eligible |
| NCT06842108 | non_match |  | Age range 30-50 only; patient is 55, clearly excluded |
| NCT07036796 | match | ✓ | T2DM with neuropathy trial; patient age 55 within 40-75 range |
| NCT06572345 | non_match |  | Pediatric T2DM trial; age 12-17, patient is 55 |
| NCT06337812 | non_match |  | Requires HFpEF diagnosis; patient has no heart failure |
| NCT07196371 | match | ✓ | T2D trial, HbA1c 8.2% fits 5.7-9.0% range, age 55 within 19-64 |
| NCT06115265 | match | ✓ | T2D/prediabetes trial, BMI≥27 and HbA1c≥5.7% criteria met |
| NCT06180837 | non_match |  | Sleep/lifestyle study, age limit 18-45, patient is 55 |
| NCT06798181 | non_match |  | Neuropathic pain in T2D study; patient has no stated neuropathic pain |
| NCT07187830 | non_match |  | Requires CKD stages G1-G4; patient eGFR=78 (G2 possible) but trial focus is CKD+T2D with semaglutide; could be ambiguous but eGFR 78 fits G2 |
| NCT05822544 | non_match |  | Healthy subjects only; patient has active T2D |
| NCT06080425 | non_match |  | Requires living in rural Kentucky; no indication patient does |
| NCT02836808 | match | ✓ | T2D trial, age 18-70, no clear exclusion for this patient |
| NCT07216508 | non_match |  | Liver transplant glycemic control study; patient has no liver transplant |
| NCT05539196 | non_match |  | Parkinson's disease registry; unrelated to T2D |
| NCT06098612 | non_match |  | Parkinson's disease PET imaging; unrelated to T2D |
| NCT07630545 | non_match |  | Parkinson's disease phase 1; unrelated to T2D |
| NCT06467695 | non_match |  | Parkinson's disease tDCS study; unrelated to T2D |
| NCT06835595 | non_match |  | Parkinson's disease biomarker study; unrelated to T2D |
| NCT06133283 | non_match |  | Parkinson's disease exercise/VR study; unrelated to T2D |
| NCT04650932 | non_match |  | Parkinson's disease DBS study; unrelated to T2D |
| NCT03551392 | non_match |  | Parkinson's/aging cognitive study, age 65-89; unrelated to T2D |
| NCT06490809 | non_match |  | Parkinson's disease physiotherapy; unrelated to T2D |
| NCT06295263 | non_match |  | Parkinson's disease AI diagnosis; unrelated to T2D |
| NCT07157735 | non_match |  | Parkinson's disease drug trial; unrelated to T2D |
| NCT05843084 | non_match |  | Parkinson's disease DBS MRI study; unrelated to T2D |
| NCT06777134 | non_match |  | Multiple sclerosis pelvic floor study; unrelated to T2D |
| NCT07353216 | non_match |  | Relapsing multiple sclerosis trial; unrelated to T2D |
| NCT06394310 | non_match |  | Multiple sclerosis dry needling; unrelated to T2D |
| NCT06920524 | non_match |  | Spasticity/stroke botulinum toxin study; unrelated to T2D |
| NCT04721717 | non_match |  | Paralysis writing workshop; unrelated to T2D |
| NCT04047628 | non_match |  | Relapsing MS stem cell transplant trial; unrelated to T2D |
| NCT05849467 | non_match |  | MS/PML imaging study; unrelated to T2D |
| NCT04634994 | non_match |  | Progressive MS synaptic density PET study; unrelated to T2D |
| NCT07137624 | non_match |  | Multiple sclerosis gait study; unrelated to T2D |
| NCT07492667 | non_match |  | Multiple sclerosis diagnostic criteria study; unrelated to T2D |
| NCT07461987 | non_match |  | Multiple sclerosis exercise study; unrelated to T2D |
| NCT07355387 | non_match |  | Multiple sclerosis balance intervention; unrelated to T2D |
| NCT02989298 | non_match |  | Peritoneal dialysis ESRD registry; unrelated to T2D |
| NCT04741646 | non_match |  | Pediatric CKD phosphate binder study; unrelated to T2D |
| NCT01531257 | non_match |  | Kidney transplant rejection monitoring; unrelated to T2D |
| NCT04654000 | non_match |  | Calciphylaxis hemodialysis trial; unrelated to T2D |
| NCT05465044 | non_match |  | ESRD incremental hemodialysis trial; unrelated to T2D |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis study; unrelated to T2D |
| NCT07206524 | non_match |  | Hemodialysis magnesium/dialysate study; unrelated to T2D |
| NCT07241390 | ambiguous |  | Orforglipron ASCVD/CKD trial; T2D likely implied but not explicitly required |
| NCT05753020 | non_match |  | Advanced CKD age≥75 study; patient eGFR=78, age=55, not eligible |
| NCT03836482 | non_match |  | Acute-on-chronic heart failure ICU study; unrelated to T2D |
| NCT06572215 | non_match |  | Sickle cell nephropathy or kidney donor study; unrelated to T2D |
| NCT06677437 | non_match |  | Chronic renal failure kidney transplant study; unrelated to T2D |
| NCT05858437 | non_match |  | Pediatric CKD stage 5D hemodialysis study; unrelated to T2D |
| NCT06360380 | non_match |  | Heart failure fluid overload device study; unrelated to T2D |
| NCT06400927 | non_match |  | Heart failure virtual assistant pilot; unrelated to T2D |
| NCT05146336 | non_match |  | Septic shock CytoSorb registry; unrelated to T2D |
| NCT05636176 | non_match |  | Heart failure with preserved ejection fraction trial; unrelated to T2D |
| NCT04237701 | non_match |  | Heart failure registry; patient has type 2 diabetes, not heart failure. |
| NCT05486000 | non_match |  | Left heart failure treatment; patient has type 2 diabetes, not heart failure. |
| NCT07318103 | non_match |  | Heart failure fluid retention trial; unrelated to type 2 diabetes. |
| NCT07385417 | non_match |  | Atrial fibrillation/HFpEF trial; patient has type 2 diabetes, not these conditions. |
| NCT06937827 | non_match |  | HFpEF readmission study; patient has type 2 diabetes, not heart failure. |
| NCT04441203 | non_match |  | Chronic heart failure self-management; patient has type 2 diabetes, not heart failure. |
| NCT07489105 | non_match |  | Heart failure yoga study; patient has type 2 diabetes, not heart failure. |
| NCT05582044 | non_match |  | HFpEF exercise study; patient has type 2 diabetes, not HFpEF. |
| NCT06023589 | non_match |  | Pediatric asthma trial; wrong disease and age range. |
| NCT06621056 | non_match |  | Asthma exacerbations cohort; patient has type 2 diabetes, not asthma. |
| NCT07320066 | non_match |  | Asthma rehabilitation trial; unrelated to type 2 diabetes. |
| NCT07508280 | non_match |  | Asthma exercise trial; unrelated to type 2 diabetes. |
| NCT05114096 | non_match |  | Preterm birth corticosteroid trial; patient is not pregnant. |
| NCT05632588 | non_match |  | Near fatal asthma in children; wrong disease and age range. |
| NCT04763447 | non_match |  | Severe allergic asthma omalizumab trial; unrelated to type 2 diabetes. |
| NCT07129616 | non_match |  | Pediatric asthma remote monitoring; wrong disease and age. |
| NCT05999032 | non_match |  | Pediatric asthma program; wrong disease and age. |
| NCT03505216 | non_match |  | Pediatric airway cohort; wrong disease and age range. |
| NCT06837922 | non_match |  | Asthma monoclonal antibody trial; patient has type 2 diabetes, not asthma. |
| NCT06902766 | non_match |  | Pediatric asthma digital management; wrong disease and age. |
| NCT06236880 | non_match |  | Major depressive disorder trial; patient has type 2 diabetes, not MDD. |
| NCT05973851 | non_match |  | Major depressive disorder pharmacological trial; unrelated to type 2 diabetes. |
| NCT07115628 | non_match |  | MDD/ECT dTMS trial; patient has type 2 diabetes, not MDD. |
| NCT07041073 | non_match |  | MDD neurofeedback trial; unrelated to type 2 diabetes. |
| NCT06793397 | non_match |  | MDD psilocybin trial; patient has type 2 diabetes, not MDD. |
| NCT06045897 | non_match |  | Psychotic disorder EEG trial; unrelated to type 2 diabetes. |
| NCT06443216 | non_match |  | MDD slow wave sleep modulation; unrelated to type 2 diabetes. |
| NCT07528014 | non_match |  | Depressed mood esketamine/TMS trial; unrelated to type 2 diabetes. |
| NCT06780917 | non_match |  | MDD/MCI cognitive assessment; unrelated to type 2 diabetes. |
| NCT05480150 | non_match |  | Bipolar/MDD longitudinal study; unrelated to type 2 diabetes. |
| NCT07050355 | non_match |  | Post-stroke depression rTMS trial; unrelated to type 2 diabetes. |
| NCT06072898 | non_match |  | Psilocybin depression neuroimaging trial; unrelated to type 2 diabetes. |

## p_parkinsons — Neuro — Parkinson's disease, 67M

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension study; unrelated to Parkinson's disease |
| NCT07580014 | non_match |  | Glaucoma/ocular study; unrelated to Parkinson's disease |
| NCT05460416 | non_match |  | Frozen embryo transfer in females; unrelated to Parkinson's disease |
| NCT06791668 | non_match |  | Preeclampsia in females; unrelated to Parkinson's disease |
| NCT06632379 | non_match |  | Postpartum hypertension in females; unrelated to Parkinson's disease |
| NCT07176260 | non_match |  | Pre-capillary pulmonary hypertension; unrelated to Parkinson's disease |
| NCT06139523 | non_match |  | Pediatric OCT retinal imaging; unrelated to Parkinson's disease |
| NCT04532489 | non_match |  | PET imaging radiotracer for adrenal; unrelated to Parkinson's disease |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension cohort; unrelated to Parkinson's disease |
| NCT07041281 | non_match |  | Pregnancy-associated hypertension in females; unrelated to Parkinson's disease |
| NCT06877234 | non_match |  | Essential hypertension; age limit ≤65, patient is 67 |
| NCT05566002 | non_match |  | Pulmonary hypertension AI evaluation; unrelated to Parkinson's disease |
| NCT02770066 | non_match |  | Renovascular hypertension angioplasty; unrelated to Parkinson's disease |
| NCT05611268 | non_match |  | Eisenmenger syndrome; unrelated to Parkinson's disease |
| NCT06511479 | non_match |  | Hypertension in Black women only; unrelated to Parkinson's disease |
| NCT05795335 | non_match |  | HR+ breast cancer CDK4/6 inhibitors; unrelated to Parkinson's disease |
| NCT05056350 | non_match |  | Breast cancer return-to-work; unrelated to Parkinson's disease |
| NCT06188520 | non_match |  | ER+HER2- breast cancer, females only; unrelated to Parkinson's disease |
| NCT07347600 | non_match |  | PIK3CA-mutated HR+/HER2- breast cancer; unrelated to Parkinson's disease |
| NCT05216432 | non_match |  | PIK3CA mutation solid tumors; unrelated to Parkinson's disease |
| NCT06123988 | non_match |  | Metastatic breast cancer exercise/fasting; females only |
| NCT06111417 | non_match |  | BRCA1/2 screening for breast cancer; unrelated to Parkinson's disease |
| NCT07285382 | non_match |  | HR+ HER2- breast cancer females only; unrelated to Parkinson's disease |
| NCT06686459 | non_match |  | Invasive breast cancer females only; unrelated to Parkinson's disease |
| NCT06032390 | non_match |  | Mammography screening in women; unrelated to Parkinson's disease |
| NCT03909282 | non_match |  | DCIS breast surgery in women; unrelated to Parkinson's disease |
| NCT04265937 | non_match |  | Breast cancer genetic susceptibility; unrelated to Parkinson's disease |
| NCT06330064 | non_match |  | Recurrent/metastatic solid tumors; unrelated to Parkinson's disease |
| NCT07257809 | non_match |  | Breast cancer T-DM1 thrombocytopenia; unrelated to Parkinson's disease |
| NCT05787834 | non_match |  | Breast/cancer chemotherapy cardiotoxicity; unrelated to Parkinson's disease |
| NCT07591857 | non_match |  | Breast cancer cognitive impairment in women; unrelated to Parkinson's disease |
| NCT07101601 | non_match |  | Advanced breast cancer Phase 1; unrelated to Parkinson's disease |
| NCT06906601 | non_match |  | Breast-conserving surgery localization; unrelated to Parkinson's disease |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms genetic bases; unrelated to Parkinson's disease |
| NCT03749980 | non_match |  | Von Hippel-Lindau disease; unrelated to Parkinson's disease |
| NCT01496625 | non_match |  | Retinal disease biorepository; unrelated to Parkinson's disease |
| NCT07171905 | non_match |  | VHL disease carbonic anhydrase IX; unrelated to Parkinson's disease |
| NCT00001238 | non_match |  | VHL renal/urologic malignancies; unrelated to Parkinson's disease |
| NCT05424016 | non_match |  | VHL CNS hemangioblastomas; unrelated to Parkinson's disease |
| NCT06194669 | non_match |  | VHL kidney tubule somatic mutation; unrelated to Parkinson's disease |
| NCT04924075 | non_match |  | Pheochromocytoma/paraganglioma VHL; unrelated to Parkinson's disease |
| NCT05955014 | non_match |  | Von Hippel-Lindau disease data collection; unrelated to Parkinson's disease |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumors screening; unrelated to Parkinson's disease |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumors; unrelated to Parkinson's disease |
| NCT07167329 | non_match |  | VHL belzutifan real-world study; unrelated to Parkinson's disease |
| NCT06553339 | non_match |  | VHL clear cell renal carcinoma; unrelated to Parkinson's disease |
| NCT07557225 | non_match |  | CAIX PET/CT for renal cell cancer; unrelated to Parkinson's disease |
| NCT06573723 | non_match |  | Rare diseases registry; Parkinson's disease not listed |
| NCT03050268 | non_match |  | Childhood cancer predisposition genetics; unrelated to Parkinson's disease |
| NCT07405164 | non_match |  | VHL belzutifan extension study; unrelated to Parkinson's disease |
| NCT06951646 | non_match |  | Non-small cell lung cancer trial; patient has Parkinson's disease. |
| NCT06939127 | non_match |  | NSCLC trial; patient has Parkinson's disease, not lung cancer. |
| NCT07247227 | non_match |  | NSCLC trial; patient has Parkinson's disease. |
| NCT07510724 | non_match |  | Lung cancer trial; patient has Parkinson's disease. |
| NCT06467500 | non_match |  | NSCLC trial; patient has Parkinson's disease. |
| NCT05363319 | non_match |  | NSCLC observational study; patient has Parkinson's disease. |
| NCT05060796 | non_match |  | NSCLC CAR-T trial; patient has Parkinson's disease. |
| NCT05873686 | non_match |  | Advanced solid tumor trial; patient has Parkinson's disease, not cancer. |
| NCT03786003 | non_match |  | NSCLC surgery trial; patient has Parkinson's disease. |
| NCT06730503 | non_match |  | NSCLC immunotherapy biomarker study; patient has Parkinson's disease. |
| NCT07111520 | non_match |  | NSCLC trial; patient has Parkinson's disease. |
| NCT06224387 | non_match |  | Solid tumor trial; patient has Parkinson's disease, not cancer. |
| NCT06055465 | non_match |  | NSCLC neoadjuvant trial; patient has Parkinson's disease. |
| NCT05234307 | non_match |  | NSCLC trial; patient has Parkinson's disease. |
| NCT06248606 | non_match |  | NSCLC/KRAS trial; patient has Parkinson's disease. |
| NCT06037733 | non_match |  | NSCLC radiotherapy trial; patient has Parkinson's disease. |
| NCT07006727 | non_match |  | SCLC trial; patient has Parkinson's disease. |
| NCT05600400 | non_match |  | Prostate cancer trial; patient has Parkinson's disease. |
| NCT07450599 | non_match |  | Prostate cancer trial; patient has Parkinson's disease. |
| NCT06613100 | non_match |  | Prostate cancer trial; patient has Parkinson's disease. |
| NCT06449781 | non_match |  | Prostate cancer trial; patient has Parkinson's disease. |
| NCT04992728 | non_match |  | Prostate cancer imaging trial; patient has Parkinson's disease. |
| NCT03802851 | non_match |  | Prostate cancer/LUTS trial; patient has Parkinson's disease. |
| NCT06392737 | non_match |  | Prostate cancer biopsy trial; patient has Parkinson's disease. |
| NCT07180381 | non_match |  | Prostate cancer screening trial; patient has Parkinson's disease. |
| NCT05019846 | non_match |  | Prostate cancer radiotherapy trial; patient has Parkinson's disease. |
| NCT07427043 | non_match |  | Post-prostatectomy analgesia trial; patient has Parkinson's disease. |
| NCT06288113 | non_match |  | mCRPC lutetium trial; patient has Parkinson's disease. |
| NCT06756334 | non_match |  | Prostate cancer imaging trial; patient has Parkinson's disease. |
| NCT06773598 | non_match |  | Prostate cancer MRI trial; patient has Parkinson's disease. |
| NCT05313815 | non_match |  | Prostate cancer radiotherapy trial; patient has Parkinson's disease. |
| NCT06617923 | non_match |  | Ovarian cancer trial; patient has Parkinson's disease. |
| NCT06842524 | non_match |  | PCOS trial; patient is male with Parkinson's disease. |
| NCT06693596 | non_match |  | Adnexal mass trial in females; patient is male with Parkinson's disease. |
| NCT05444270 | non_match |  | Ovarian cancer trial; patient has Parkinson's disease. |
| NCT06775470 | non_match |  | Ovarian cancer trial; patient has Parkinson's disease. |
| NCT05470920 | non_match |  | Ovarian/pancreatic cancer genetic testing; patient has Parkinson's disease. |
| NCT07303894 | non_match |  | Ovarian cancer trial; patient has Parkinson's disease. |
| NCT06564428 | non_match |  | Ovarian cancer cohort; patient has Parkinson's disease. |
| NCT07129434 | non_match |  | PCOS/obesity maternal trial; patient is male with Parkinson's disease. |
| NCT06856499 | non_match |  | Ovarian cancer trial; patient has Parkinson's disease. |
| NCT06305299 | non_match |  | Ovarian cancer CAR-T trial; patient has Parkinson's disease. |
| NCT07138222 | non_match |  | Melanoma trial; patient has Parkinson's disease, not melanoma. |
| NCT06709872 | non_match |  | Ovarian cancer biomarker trial; patient has Parkinson's disease. |
| NCT05502016 | non_match |  | Type 2 diabetes trial; patient has Parkinson's disease. |
| NCT06852950 | non_match |  | Type 2 diabetes trial; patient has Parkinson's disease. |
| NCT06842108 | non_match |  | Type 2 diabetes trial; patient has Parkinson's disease. |
| NCT07036796 | non_match |  | Diabetic peripheral neuropathy trial; patient has Parkinson's disease. |
| NCT06572345 | non_match |  | Pediatric T2DM/obesity trial; patient has Parkinson's disease. |
| NCT06337812 | non_match |  | T2DM/heart failure trial; patient has Parkinson's disease. |
| NCT07196371 | non_match |  | Type 2 diabetes trial, age 19-64; patient has PD and is 67 |
| NCT06115265 | non_match |  | Type 2 diabetes/ketogenic diet trial; not relevant to PD |
| NCT06180837 | non_match |  | Sleep/cardiometabolic risk, age 18-45; patient is 67 with PD |
| NCT06798181 | non_match |  | Neuropathic pain in type 2 diabetes; not PD |
| NCT07187830 | non_match |  | CKD with type 2 diabetes trial; not PD |
| NCT05822544 | non_match |  | Healthy subjects only; patient has active PD |
| NCT06080425 | non_match |  | Type 2 diabetes in rural Kentucky; not PD |
| NCT02836808 | non_match |  | Type 2 diabetes management trial; not PD |
| NCT07216508 | non_match |  | Liver transplant glycemic control; not PD |
| NCT05539196 | match | ✓ | Parkinson's disease pallidotomy registry; patient is 67, meets age criteria |
| NCT06098612 | match | ✓ | PD PET imaging study; age 50-80, patient is 67 |
| NCT07630545 | non_match |  | Parts 1-2 limited to age ≤55 healthy volunteers; PD part age unclear but primarily healthy volunteers |
| NCT06467695 | non_match |  | Age limit 19-65; patient is 67, clearly excluded by age |
| NCT06835595 | match | ✓ | Idiopathic PD TMS biomarker study; no clear exclusion for this patient |
| NCT06133283 | match | ✓ | Idiopathic PD exercise/VR study; age 18-85, patient fits |
| NCT04650932 | non_match |  | Requires prior Boston Scientific DBS implant; patient not stated to have DBS |
| NCT03551392 | match | ✓ | PD/aging cognitive intervention; age 65-89, patient is 67 |
| NCT06490809 | match | ✓ | PD physiotherapy study; age 50-80, patient is 67 |
| NCT06295263 | match | ✓ | Primary PD AI diagnosis/treatment study; patient fits age range |
| NCT07157735 | match | ✓ | Early PD phase 2 trial; age 50-80, patient is 67 |
| NCT05843084 | non_match |  | Requires prior STN DBS implantation; patient not stated to have DBS |
| NCT06777134 | non_match |  | Multiple sclerosis, females only; patient has PD and is male |
| NCT07353216 | non_match |  | Relapsing multiple sclerosis; not PD |
| NCT06394310 | non_match |  | Multiple sclerosis spasticity; not PD |
| NCT06920524 | non_match |  | Spasticity botulinum toxin injections; not PD |
| NCT04721717 | ambiguous |  | Paralysis writing workshop; PD listed as eligible condition but not primary focus |
| NCT04047628 | non_match |  | Multiple sclerosis stem cell transplant; not PD |
| NCT05849467 | non_match |  | MS/PML imaging study; not PD |
| NCT04634994 | non_match |  | Progressive multiple sclerosis PET study; not PD |
| NCT07137624 | non_match |  | Multiple sclerosis gait study; not PD |
| NCT07492667 | non_match |  | Multiple sclerosis diagnostic criteria study; not PD |
| NCT07461987 | non_match |  | Multiple sclerosis, females only, age 20-45; patient is male with PD |
| NCT07355387 | non_match |  | Multiple sclerosis balance intervention; not PD |
| NCT02989298 | non_match |  | Peritoneal dialysis registry; not PD |
| NCT04741646 | non_match |  | Pediatric CKD phosphate binder study; not PD |
| NCT01531257 | non_match |  | Kidney transplant monitoring; not PD |
| NCT04654000 | non_match |  | Calciphylaxis hemodialysis; not PD |
| NCT05465044 | non_match |  | ESRD hemodialysis trial; not PD |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis; not PD |
| NCT07206524 | non_match |  | Hemodialysis magnesium study; not PD |
| NCT07241390 | non_match |  | ASCVD/CKD cardiovascular outcomes; not PD |
| NCT05753020 | non_match |  | Advanced CKD decision-making; not PD |
| NCT03836482 | non_match |  | Acute on chronic heart failure ICU; not PD |
| NCT06572215 | non_match |  | Sickle cell nephropathy/kidney donation; not PD |
| NCT06677437 | non_match |  | Kidney transplant vascular preparation; not PD |
| NCT05858437 | non_match |  | Pediatric CKD hemodialysis; not PD |
| NCT06360380 | non_match |  | Heart failure fluid overload management; not PD |
| NCT06400927 | non_match |  | Heart failure virtual assistant pilot; not PD |
| NCT05146336 | non_match |  | Septic shock CytoSorb registry; not PD |
| NCT05636176 | non_match |  | Heart failure morbidity/mortality trial; not PD |
| NCT04237701 | non_match |  | Heart failure registry, not Parkinson's disease |
| NCT05486000 | non_match |  | Left heart failure treatment, not Parkinson's disease |
| NCT07318103 | non_match |  | Heart failure fluid retention trial, not Parkinson's disease |
| NCT07385417 | non_match |  | Atrial fibrillation/HFpEF trial, not Parkinson's disease |
| NCT06937827 | non_match |  | HFpEF readmission study, not Parkinson's disease |
| NCT04441203 | non_match |  | Chronic heart failure self-management, not Parkinson's disease |
| NCT07489105 | non_match |  | Heart failure yoga study, not Parkinson's disease |
| NCT05582044 | non_match |  | HFpEF exercise tolerance study, not Parkinson's disease |
| NCT06023589 | non_match |  | Pediatric asthma trial, not Parkinson's disease |
| NCT06621056 | non_match |  | Asthma exacerbations cohort, not Parkinson's disease |
| NCT07320066 | non_match |  | Asthma inspiratory muscle training, not Parkinson's disease |
| NCT07508280 | non_match |  | Asthma exercise trial, not Parkinson's disease |
| NCT05114096 | non_match |  | Preterm birth trial; female only, patient is male |
| NCT05632588 | non_match |  | Pediatric near-fatal asthma, not Parkinson's disease |
| NCT04763447 | non_match |  | Severe allergic asthma omalizumab trial, not Parkinson's disease |
| NCT07129616 | non_match |  | Pediatric asthma remote monitoring, not Parkinson's disease |
| NCT05999032 | non_match |  | Pediatric asthma program, not Parkinson's disease |
| NCT03505216 | non_match |  | Pediatric airway cohort, not Parkinson's disease |
| NCT06837922 | non_match |  | Asthma monoclonal antibody trial, not Parkinson's disease |
| NCT06902766 | non_match |  | Pediatric asthma digital management, not Parkinson's disease |
| NCT06236880 | non_match |  | MDD trial; age limit 65, patient is 67 |
| NCT05973851 | non_match |  | MDD trial; age limit 65, patient is 67 |
| NCT07115628 | non_match |  | MDD/ECT trial; age limit 70, patient has depression but condition is Parkinson's |
| NCT07041073 | non_match |  | MDD with anxiety; age limit 65, patient is 67 |
| NCT06793397 | non_match |  | MDD psilocybin trial; targets depression not Parkinson's disease |
| NCT06045897 | non_match |  | Psychotic disorders at-risk states, not Parkinson's disease |
| NCT06443216 | non_match |  | MDD sleep modulation; age limit 60, patient is 67 |
| NCT07528014 | non_match |  | Depressed mood esketamine/TMS study, not Parkinson's disease |
| NCT06780917 | non_match |  | MCI/MDD cognitive platform; not Parkinson's disease |
| NCT05480150 | non_match |  | Bipolar/MDD study; age limit 65, patient is 67 |
| NCT07050355 | non_match |  | Post-stroke depression rTMS trial, not Parkinson's disease |
| NCT06072898 | non_match |  | Psilocybin depression neuroimaging; age limit 64, patient is 67 |

## p_ms — Neuro — Multiple sclerosis, 38F, relapsing-remitting

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension study; unrelated to multiple sclerosis. |
| NCT07580014 | non_match |  | Glaucoma/ocular study; unrelated to multiple sclerosis. |
| NCT05460416 | non_match |  | Frozen embryo transfer/preeclampsia; unrelated to MS. |
| NCT06791668 | non_match |  | Severe preeclampsia treatment; unrelated to MS. |
| NCT06632379 | non_match |  | Postpartum cardiovascular risk; unrelated to MS. |
| NCT07176260 | non_match |  | Pre-capillary pulmonary hypertension; unrelated to MS. |
| NCT06139523 | non_match |  | Pediatric OCT retinal imaging; unrelated to MS. |
| NCT04532489 | non_match |  | PET imaging adrenal/healthy volunteers; unrelated to MS. |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension cohort; unrelated to MS. |
| NCT07041281 | non_match |  | Pregnancy-associated hypertension; unrelated to MS. |
| NCT06877234 | non_match |  | Essential hypertension treatment; unrelated to MS. |
| NCT05566002 | non_match |  | Pulmonary hypertension AI evaluation; unrelated to MS. |
| NCT02770066 | non_match |  | Renovascular hypertension registry; unrelated to MS. |
| NCT05611268 | non_match |  | Eisenmenger syndrome; unrelated to MS. |
| NCT06511479 | non_match |  | Hypertension mindfulness in Black women; unrelated to MS. |
| NCT05795335 | non_match |  | HR+ advanced breast cancer CDK4/6 inhibitors; unrelated to MS. |
| NCT05056350 | non_match |  | Breast cancer return-to-work coaching; unrelated to MS. |
| NCT06188520 | non_match |  | ER+ HER2- advanced breast cancer; unrelated to MS. |
| NCT07347600 | non_match |  | PIK3CA-mutated HR+/HER2- breast cancer; unrelated to MS. |
| NCT05216432 | non_match |  | PIK3CA mutant solid tumors; unrelated to MS. |
| NCT06123988 | non_match |  | HR+ advanced breast cancer exercise/fasting; unrelated to MS. |
| NCT06111417 | non_match |  | BRCA1/2 screening in breast cancer; unrelated to MS. |
| NCT07285382 | non_match |  | HR+/HER2- advanced breast cancer CDK4/6; unrelated to MS. |
| NCT06686459 | non_match |  | Invasive breast cancer radiotherapy; unrelated to MS. |
| NCT06032390 | non_match |  | Mammography AI screening; unrelated to MS. |
| NCT03909282 | non_match |  | DCIS breast cancer surgery; unrelated to MS. |
| NCT04265937 | non_match |  | Breast cancer genetic susceptibility; unrelated to MS. |
| NCT06330064 | non_match |  | Solid tumor I-DXd study; unrelated to MS. |
| NCT07257809 | non_match |  | Breast cancer T-DM1 thrombocytopenia; unrelated to MS. |
| NCT05787834 | non_match |  | Breast/cancer respiratory muscle training; unrelated to MS. |
| NCT07591857 | non_match |  | Breast cancer cognitive impairment teleintervention; unrelated to MS. |
| NCT07101601 | non_match |  | Advanced breast cancer phase 1; unrelated to MS. |
| NCT06906601 | non_match |  | Breast cancer preoperative localization; unrelated to MS. |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms genetic study; unrelated to MS. |
| NCT03749980 | non_match |  | Von Hippel-Lindau disease; unrelated to MS. |
| NCT01496625 | non_match |  | Retinal disease biorepository; unrelated to MS. |
| NCT07171905 | non_match |  | VHL disease carbonic anhydrase IX; unrelated to MS. |
| NCT00001238 | non_match |  | VHL/renal cancer; unrelated to MS. |
| NCT05424016 | non_match |  | VHL hemangioblastoma propranolol; unrelated to MS. |
| NCT06194669 | non_match |  | VHL kidney tumor initiation; unrelated to MS. |
| NCT04924075 | non_match |  | Pheochromocytoma/paraganglioma belzutifan; unrelated to MS. |
| NCT05955014 | non_match |  | VHL disease data collection; unrelated to MS. |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumor screening; unrelated to MS. |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumors; unrelated to MS. |
| NCT07167329 | non_match |  | VHL belzutifan real-world study; unrelated to MS. |
| NCT06553339 | non_match |  | VHL/clear cell RCC phase 1; unrelated to MS. |
| NCT07557225 | non_match |  | CAIX PET imaging renal cancer; unrelated to MS. |
| NCT06573723 | non_match |  | Rare diseases registry; MS not listed as target condition. |
| NCT03050268 | non_match |  | Childhood cancer predisposition genetics; unrelated to MS. |
| NCT07405164 | non_match |  | VHL belzutifan extension study; unrelated to MS. |
| NCT06951646 | non_match |  | Lung cancer trial; patient has multiple sclerosis |
| NCT06939127 | non_match |  | NSCLC trial; unrelated to multiple sclerosis |
| NCT07247227 | non_match |  | NSCLC trial; unrelated to multiple sclerosis |
| NCT07510724 | non_match |  | Lung cancer trial; unrelated to multiple sclerosis |
| NCT06467500 | non_match |  | NSCLC trial; unrelated to multiple sclerosis |
| NCT05363319 | non_match |  | NSCLC trial; unrelated to multiple sclerosis |
| NCT05060796 | non_match |  | NSCLC CAR-T trial; unrelated to multiple sclerosis |
| NCT05873686 | non_match |  | Advanced solid tumors trial; unrelated to multiple sclerosis |
| NCT03786003 | non_match |  | NSCLC surgical trial; unrelated to multiple sclerosis |
| NCT06730503 | non_match |  | Lung cancer immunotherapy trial; unrelated to MS |
| NCT07111520 | non_match |  | NSCLC trial; unrelated to multiple sclerosis |
| NCT06224387 | non_match |  | Solid tumors trial; unrelated to multiple sclerosis |
| NCT06055465 | non_match |  | Lung cancer trial; unrelated to multiple sclerosis |
| NCT05234307 | non_match |  | NSCLC trial; unrelated to multiple sclerosis |
| NCT06248606 | non_match |  | NSCLC KRAS trial; unrelated to multiple sclerosis |
| NCT06037733 | non_match |  | NSCLC radiotherapy trial; unrelated to multiple sclerosis |
| NCT07006727 | non_match |  | SCLC trial; unrelated to multiple sclerosis |
| NCT05600400 | non_match |  | Prostate cancer trial; wrong disease and sex |
| NCT07450599 | non_match |  | Prostate cancer trial; wrong disease and sex |
| NCT06613100 | non_match |  | Prostate cancer trial; wrong disease and sex |
| NCT06449781 | non_match |  | Prostate cancer trial; wrong disease and sex |
| NCT04992728 | non_match |  | Prostate cancer imaging trial; wrong disease and sex |
| NCT03802851 | non_match |  | Prostate cancer trial; unrelated to multiple sclerosis |
| NCT06392737 | non_match |  | Prostate cancer biopsy trial; wrong disease and sex |
| NCT07180381 | non_match |  | Prostate cancer trial; wrong disease and sex |
| NCT05019846 | non_match |  | Prostate cancer radiotherapy trial; wrong disease and sex |
| NCT07427043 | non_match |  | Prostate surgery analgesia trial; wrong disease and sex |
| NCT06288113 | non_match |  | Prostate cancer trial; wrong disease and sex |
| NCT06756334 | non_match |  | Prostate cancer imaging trial; wrong disease and sex |
| NCT06773598 | non_match |  | Prostate cancer MRI trial; unrelated to multiple sclerosis |
| NCT05313815 | non_match |  | Prostate cancer radiotherapy trial; wrong disease and sex |
| NCT06617923 | non_match |  | Ovarian cancer trial; unrelated to multiple sclerosis |
| NCT06842524 | non_match |  | PCOS trial; unrelated to multiple sclerosis |
| NCT06693596 | non_match |  | Adnexal mass in patients ≤20 years; wrong disease and age |
| NCT05444270 | non_match |  | Ovarian cancer trial; unrelated to multiple sclerosis |
| NCT06775470 | non_match |  | Ovarian cancer BRCA study; unrelated to multiple sclerosis |
| NCT05470920 | non_match |  | Ovarian/pancreatic cancer genetic testing; unrelated to MS |
| NCT07303894 | non_match |  | Ovarian cancer trial; unrelated to multiple sclerosis |
| NCT06564428 | non_match |  | Ovarian cancer hereditary risk study; unrelated to MS |
| NCT07129434 | non_match |  | PCOS/obesity trial; unrelated to multiple sclerosis |
| NCT06856499 | non_match |  | Ovarian cancer PARP inhibitor trial; unrelated to MS |
| NCT06305299 | non_match |  | Ovarian cancer CAR-T trial; unrelated to multiple sclerosis |
| NCT07138222 | non_match |  | Melanoma trial; unrelated to multiple sclerosis |
| NCT06709872 | non_match |  | Ovarian cancer diagnostic trial; unrelated to MS |
| NCT05502016 | non_match |  | Type 2 diabetes trial; unrelated to multiple sclerosis |
| NCT06852950 | non_match |  | Type 2 diabetes glucose monitoring; unrelated to MS |
| NCT06842108 | non_match |  | Type 2 diabetes cardiopulmonary trial; unrelated to MS |
| NCT07036796 | non_match |  | Diabetic peripheral neuropathy trial; unrelated to MS |
| NCT06572345 | non_match |  | Pediatric obesity/T2DM trial; wrong disease and age |
| NCT06337812 | non_match |  | T2DM and heart failure trial; unrelated to multiple sclerosis |
| NCT07196371 | non_match |  | Type 2 diabetes trial, not MS. |
| NCT06115265 | non_match |  | Type 2 diabetes/ketogenic diet trial, not MS. |
| NCT06180837 | non_match |  | Sleep/cardiometabolic risk study, not MS. |
| NCT06798181 | non_match |  | Type 2 diabetes neuropathic pain, not MS. |
| NCT07187830 | non_match |  | CKD in type 2 diabetes, not MS. |
| NCT05822544 | non_match |  | Healthy subjects phase 1 trial, not MS. |
| NCT06080425 | non_match |  | Type 2 diabetes in rural Kentucky, not MS. |
| NCT02836808 | non_match |  | Type 2 diabetes management trial, not MS. |
| NCT07216508 | non_match |  | Liver transplant glycemic control, not MS. |
| NCT05539196 | non_match |  | Parkinson's disease pallidotomy registry, not MS. |
| NCT06098612 | non_match |  | Parkinson's disease PET imaging, not MS. |
| NCT07630545 | non_match |  | Parkinson's disease phase 1 healthy volunteers, not MS. |
| NCT06467695 | non_match |  | Parkinson's disease tDCS study, not MS. |
| NCT06835595 | non_match |  | Parkinson's disease TMS biomarker study, not MS. |
| NCT06133283 | non_match |  | Parkinson's disease exercise/VR trial, not MS. |
| NCT04650932 | non_match |  | Parkinson's disease DBS trial, not MS. |
| NCT03551392 | non_match |  | Aging/Parkinson's cognition study, not MS. |
| NCT06490809 | non_match |  | Parkinson's disease physiotherapy, not MS. |
| NCT06295263 | non_match |  | Parkinson's disease AI diagnostics, not MS. |
| NCT07157735 | non_match |  | Parkinson's disease anti-inflammatory trial, not MS. |
| NCT05843084 | non_match |  | Parkinson's disease DBS MRI study, not MS. |
| NCT06777134 | match | ✓ | MS trial targeting females with MS; patient is 38F with RRMS. |
| NCT07353216 | match | ✓ | Ofatumumab in relapsing MS; patient has RRMS, no clear exclusion. |
| NCT06394310 | match | ✓ | MS spasticity trial; patient has MS, age 38 within 18-64 range. |
| NCT06920524 | match | ✓ | Includes MS patients receiving botulinum toxin for spasticity. |
| NCT04721717 | ambiguous |  | Paralysis/neurological disease writing workshop; MS listed but unclear relevance. |
| NCT04047628 | match | ✓ | RRMS hematopoietic stem cell transplant trial; patient age 38 fits 18-55. |
| NCT05849467 | ambiguous |  | Primarily PML study; MS patients need NINDS Natural History enrollment. |
| NCT04634994 | match | ✓ | MS synaptic density PET study includes RRMS; patient age 38 fits 18-60. |
| NCT07137624 | match | ✓ | MS gait/motor imagery trial; patient has RRMS, no relapse criteria unclear. |
| NCT07492667 | ambiguous |  | Diagnostic criteria study for suspected MS; patient already has confirmed MS. |
| NCT07461987 | match | ✓ | RRMS women 20-45 trial; patient is 38F with RRMS, fits criteria. |
| NCT07355387 | match | ✓ | MS balance intervention; patient has MS, age 38 outside 40-90 range but close. |
| NCT02989298 | non_match |  | Peritoneal dialysis ESRD registry, not MS. |
| NCT04741646 | non_match |  | Pediatric CKD phosphate binder trial, not MS. |
| NCT01531257 | non_match |  | Kidney transplant monitoring study, not MS. |
| NCT04654000 | non_match |  | Calciphylaxis hemodialysis trial, not MS. |
| NCT05465044 | non_match |  | ESRD hemodialysis veterans trial, not MS. |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis trial, not MS. |
| NCT07206524 | non_match |  | Hemodialysis dialysate trial, not MS. |
| NCT07241390 | non_match |  | Cardiovascular disease/CKD orforglipron trial, not MS. |
| NCT05753020 | non_match |  | Advanced CKD elderly patients trial, not MS. |
| NCT03836482 | non_match |  | Heart failure/SCD ICU trial, not MS. |
| NCT06572215 | non_match |  | Sickle cell nephropathy/kidney donation trial, not MS. |
| NCT06677437 | non_match |  | Kidney transplant vascular trial, not MS. |
| NCT05858437 | non_match |  | Pediatric CKD hemodialysis trial, not MS. |
| NCT06360380 | non_match |  | Heart failure fluid overload trial, not MS. |
| NCT06400927 | non_match |  | Heart failure AI management trial, not MS. |
| NCT05146336 | non_match |  | Septic shock CytoSorb registry, not MS. |
| NCT05636176 | non_match |  | Heart failure ziltivekimab trial, not MS. |
| NCT04237701 | non_match |  | Heart failure registry, not multiple sclerosis. |
| NCT05486000 | non_match |  | Left heart failure trial, not multiple sclerosis. |
| NCT07318103 | non_match |  | Heart failure fluid retention trial, not MS. |
| NCT07385417 | non_match |  | Atrial fibrillation/HFpEF trial, not MS. |
| NCT06937827 | non_match |  | HFpEF readmission trial, not multiple sclerosis. |
| NCT04441203 | non_match |  | Chronic heart failure management trial, not MS. |
| NCT07489105 | non_match |  | Heart failure yoga study, not multiple sclerosis. |
| NCT05582044 | non_match |  | HFpEF exercise trial, not multiple sclerosis. |
| NCT06023589 | non_match |  | Pediatric asthma trial, not multiple sclerosis. |
| NCT06621056 | non_match |  | Asthma exacerbations cohort, not MS. |
| NCT07320066 | non_match |  | Asthma rehabilitation trial, not multiple sclerosis. |
| NCT07508280 | non_match |  | Asthma exercise trial, not multiple sclerosis. |
| NCT05114096 | non_match |  | Preterm birth trial; patient is not pregnant. |
| NCT05632588 | non_match |  | Near fatal asthma in children, not MS. |
| NCT04763447 | non_match |  | Severe allergic asthma trial, not MS. |
| NCT07129616 | non_match |  | Pediatric asthma monitoring, not multiple sclerosis. |
| NCT05999032 | non_match |  | Pediatric asthma program, not multiple sclerosis. |
| NCT03505216 | non_match |  | Pediatric airway cohort, not MS. |
| NCT06837922 | non_match |  | Asthma monoclonal antibody trial, not MS. |
| NCT06902766 | non_match |  | Pediatric asthma digital management, not MS. |
| NCT06236880 | non_match |  | Major depressive disorder trial, not MS. |
| NCT05973851 | non_match |  | Major depressive disorder trial, not MS. |
| NCT07115628 | non_match |  | MDD/ECT trial, not multiple sclerosis. |
| NCT07041073 | non_match |  | MDD with anxiety neurofeedback trial, not MS. |
| NCT06793397 | non_match |  | MDD psilocybin trial, not multiple sclerosis. |
| NCT06045897 | non_match |  | Psychotic disorders at-risk states, not MS. |
| NCT06443216 | non_match |  | MDD sleep modulation trial, not MS. |
| NCT07528014 | non_match |  | Depressed mood treatment trial, not MS. |
| NCT06780917 | non_match |  | MCI/MDD cognitive assessment, not MS; age ≥60 required. |
| NCT05480150 | non_match |  | Bipolar/MDD study, not multiple sclerosis. |
| NCT07050355 | non_match |  | Post-stroke depression trial, not multiple sclerosis. |
| NCT06072898 | non_match |  | Depressive disorder psilocybin trial, not MS. |

## p_ckd — Renal — Chronic kidney disease, 60M, stage 3b

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension study; no relation to CKD. |
| NCT07580014 | non_match |  | Glaucoma/ocular study; unrelated to CKD. |
| NCT05460416 | non_match |  | Female embryo transfer trial; wrong sex and condition. |
| NCT06791668 | non_match |  | Preeclampsia in females; wrong sex and condition. |
| NCT06632379 | non_match |  | Postpartum hypertension in females; wrong sex and condition. |
| NCT07176260 | non_match |  | Pre-capillary pulmonary hypertension; unrelated to CKD. |
| NCT06139523 | non_match |  | Pediatric/adult OCT imaging for retinal disease; unrelated to CKD. |
| NCT04532489 | non_match |  | PET imaging radiotracer in normal subjects; unrelated to CKD. |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension registry; unrelated to CKD. |
| NCT07041281 | non_match |  | Pregnancy-associated hypertension in females; wrong sex/condition. |
| NCT06877234 | non_match |  | Essential hypertension ultrasonic nerve ablation; not CKD-specific. |
| NCT05566002 | non_match |  | AI evaluation of pulmonary hypertension; unrelated to CKD. |
| NCT02770066 | non_match |  | Renovascular hypertension/renal artery obstruction angioplasty; different condition. |
| NCT05611268 | non_match |  | Eisenmenger syndrome; unrelated to CKD. |
| NCT06511479 | non_match |  | Hypertension trial for Black women only; wrong sex. |
| NCT05795335 | non_match |  | Breast cancer CDK4/6 inhibitors; unrelated to CKD. |
| NCT05056350 | non_match |  | Breast cancer return-to-work program; unrelated to CKD. |
| NCT06188520 | non_match |  | ER+HER2- breast cancer; female only, unrelated to CKD. |
| NCT07347600 | non_match |  | HR+/HER2- advanced breast cancer; unrelated to CKD. |
| NCT05216432 | non_match |  | PIK3CA mutation solid tumors; unrelated to CKD. |
| NCT06123988 | non_match |  | Hormone receptor-positive breast cancer; female, unrelated to CKD. |
| NCT06111417 | non_match |  | BRCA1/2 screening in breast cancer; unrelated to CKD. |
| NCT07285382 | non_match |  | HR+/HER2- advanced breast cancer; female only, unrelated to CKD. |
| NCT06686459 | non_match |  | Invasive breast cancer radiotherapy; female, unrelated to CKD. |
| NCT06032390 | non_match |  | Mammography screening for women; unrelated to CKD. |
| NCT03909282 | non_match |  | Ductal carcinoma in situ breast; female, unrelated to CKD. |
| NCT04265937 | non_match |  | Breast cancer genetic susceptibility; unrelated to CKD. |
| NCT06330064 | non_match |  | Solid tumor I-DXd study; unrelated to CKD. |
| NCT07257809 | non_match |  | Breast cancer T-DM1 thrombocytopenia; unrelated to CKD. |
| NCT05787834 | non_match |  | Breast/cancer respiratory muscle training; unrelated to CKD. |
| NCT07591857 | non_match |  | Breast cancer cognitive impairment; female, unrelated to CKD. |
| NCT07101601 | non_match |  | Advanced breast cancer phase 1; unrelated to CKD. |
| NCT06906601 | non_match |  | Breast surgery localization; female, unrelated to CKD. |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms; unrelated to CKD. |
| NCT03749980 | non_match |  | Von Hippel-Lindau disease; unrelated to CKD. |
| NCT01496625 | non_match |  | Retinal disease biorepository; unrelated to CKD. |
| NCT07171905 | non_match |  | VHL disease carbonic anhydrase IX imaging; unrelated to CKD. |
| NCT00001238 | non_match |  | VHL/inherited renal malignancy genetics; different condition from CKD. |
| NCT05424016 | non_match |  | VHL CNS hemangioblastoma propranolol; unrelated to CKD. |
| NCT06194669 | non_match |  | VHL renal cell carcinoma somatic mutation; different condition. |
| NCT04924075 | non_match |  | Pheochromocytoma/VHL phase 2; unrelated to CKD. |
| NCT05955014 | non_match |  | VHL disease data collection; unrelated to CKD. |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumors; unrelated to CKD. |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumors; unrelated to CKD. |
| NCT07167329 | non_match |  | VHL syndrome belzutifan study; unrelated to CKD. |
| NCT06553339 | non_match |  | VHL/clear cell RCC phase 1; different condition from CKD. |
| NCT07557225 | non_match |  | CAIX PET/CT for renal cell cancer; different condition from CKD. |
| NCT06573723 | non_match |  | Rare disease registry including VHL; not CKD-specific. |
| NCT03050268 | non_match |  | Childhood cancer predisposition genetics; unrelated to CKD. |
| NCT07405164 | non_match |  | VHL belzutifan extension study; unrelated to CKD. |
| NCT06951646 | non_match |  | NSCLC trial, no relevance to chronic kidney disease patient. |
| NCT06939127 | non_match |  | NSCLC neoadjuvant trial, unrelated to CKD. |
| NCT07247227 | non_match |  | NSCLC treatment trial, unrelated to CKD. |
| NCT07510724 | non_match |  | Lung cancer trial, unrelated to CKD. |
| NCT06467500 | non_match |  | NSCLC trial, unrelated to CKD patient. |
| NCT05363319 | non_match |  | NSCLC observational study, unrelated to CKD. |
| NCT05060796 | non_match |  | NSCLC CAR-T trial, unrelated to CKD. |
| NCT05873686 | non_match |  | Solid tumor oncology trial, unrelated to CKD. |
| NCT03786003 | non_match |  | NSCLC surgery trial, unrelated to CKD. |
| NCT06730503 | non_match |  | NSCLC immunotherapy biomarker study, unrelated to CKD. |
| NCT07111520 | non_match |  | NSCLC drug trial, unrelated to CKD. |
| NCT06224387 | non_match |  | Solid tumor oncology trial, unrelated to CKD. |
| NCT06055465 | non_match |  | NSCLC neoadjuvant trial, unrelated to CKD. |
| NCT05234307 | non_match |  | NSCLC trial, unrelated to CKD. |
| NCT06248606 | non_match |  | NSCLC KRAS trial, unrelated to CKD. |
| NCT06037733 | non_match |  | NSCLC radiotherapy trial, unrelated to CKD. |
| NCT07006727 | non_match |  | SCLC trial, unrelated to CKD. |
| NCT05600400 | non_match |  | Prostate cancer radiotherapy trial, unrelated to CKD. |
| NCT07450599 | non_match |  | Prostate cancer trial, unrelated to CKD. |
| NCT06613100 | non_match |  | Prostate cancer surgery trial, unrelated to CKD. |
| NCT06449781 | non_match |  | Prostate cancer adjuvant trial, unrelated to CKD. |
| NCT04992728 | non_match |  | Prostate cancer MRI study, unrelated to CKD. |
| NCT03802851 | non_match |  | Prostate cancer LUTS trial, unrelated to CKD. |
| NCT06392737 | non_match |  | Prostate cancer biopsy study, unrelated to CKD. |
| NCT07180381 | non_match |  | Prostate cancer imaging study, unrelated to CKD. |
| NCT05019846 | non_match |  | Prostate cancer radiotherapy trial, unrelated to CKD. |
| NCT07427043 | non_match |  | Excludes CKD (baseline Cr >1.3); patient has Cr=2, clear exclusion. |
| NCT06288113 | non_match |  | mCRPC prostate cancer trial, unrelated to CKD. |
| NCT06756334 | non_match |  | Prostate cancer PET imaging study, unrelated to CKD. |
| NCT06773598 | non_match |  | Prostate cancer ML imaging study, unrelated to CKD. |
| NCT05313815 | non_match |  | Prostate cancer radiotherapy trial, unrelated to CKD. |
| NCT06617923 | non_match |  | Ovarian cancer trial; wrong sex and disease. |
| NCT06842524 | non_match |  | PCOS trial; wrong sex and disease. |
| NCT06693596 | non_match |  | Adnexal mass in young females; wrong sex, age, disease. |
| NCT05444270 | non_match |  | Ovarian cancer trial; wrong sex and disease. |
| NCT06775470 | non_match |  | Ovarian cancer study; wrong sex and disease. |
| NCT05470920 | non_match |  | Ovarian/pancreatic cancer genetic testing; unrelated to CKD. |
| NCT07303894 | non_match |  | Ovarian cancer trial, unrelated to CKD. |
| NCT06564428 | non_match |  | Ovarian cancer cohort study, unrelated to CKD. |
| NCT07129434 | non_match |  | PCOS/obesity maternal study; wrong sex and disease. |
| NCT06856499 | non_match |  | Ovarian cancer trial; wrong sex and disease. |
| NCT06305299 | non_match |  | Ovarian cancer CAR-T trial; wrong sex and disease. |
| NCT07138222 | non_match |  | Melanoma trial, unrelated to CKD. |
| NCT06709872 | non_match |  | Ovarian cancer diagnostic study; wrong sex and disease. |
| NCT05502016 | non_match |  | T2DM education trial; does not target CKD. |
| NCT06852950 | non_match |  | T2DM glucose monitoring post-discharge; no CKD focus. |
| NCT06842108 | non_match |  | T2DM cardiopulmonary study; age range 30-50 excludes patient age 60. |
| NCT07036796 | non_match |  | Diabetic peripheral neuropathy trial; patient has no stated neuropathy. |
| NCT06572345 | non_match |  | Pediatric obesity/T2DM trial; age 12-17 excludes 60-year-old. |
| NCT06337812 | non_match |  | T2DM with HFpEF trial; patient lacks heart failure diagnosis. |
| NCT07196371 | non_match |  | Targets T2D exercise study; excludes CKD patients implicitly; HbA1c 7.4% within range but CKD not addressed |
| NCT06115265 | non_match |  | T2D/diet study; excludes cardiovascular disease but no CKD mention; patient's CKD not targeted |
| NCT06180837 | non_match |  | Lifestyle/sleep study; age limit 18-45 excludes 60-year-old patient |
| NCT06798181 | non_match |  | Neuropathic pain in T2D; requires Turkish language; no CKD relevance |
| NCT07187830 | match | ✓ | Targets CKD with T2D stages G3b explicitly; patient fits perfectly |
| NCT05822544 | non_match |  | Healthy subjects only; requires eGFR≥80; patient has eGFR 38 |
| NCT06080425 | non_match |  | T2D lifestyle study; requires rural Kentucky residence; no CKD focus |
| NCT02836808 | non_match |  | Excludes KDOQI≥3 renal failure; patient has CKD stage 3b |
| NCT07216508 | non_match |  | Liver transplant glycemic control study; unrelated to CKD |
| NCT05539196 | non_match |  | Parkinson's disease registry; unrelated to CKD |
| NCT06098612 | non_match |  | Parkinson's disease PET imaging; unrelated to CKD |
| NCT07630545 | non_match |  | Parkinson's disease healthy volunteer study; unrelated to CKD |
| NCT06467695 | non_match |  | Parkinson's disease tDCS study; unrelated to CKD |
| NCT06835595 | non_match |  | Parkinson's disease TMS biomarker study; unrelated to CKD |
| NCT06133283 | non_match |  | Parkinson's disease exercise/VR study; unrelated to CKD |
| NCT04650932 | non_match |  | Parkinson's disease DBS study; unrelated to CKD |
| NCT03551392 | non_match |  | Aging/Parkinson's study; age 65-89 excludes 60-year-old |
| NCT06490809 | non_match |  | Parkinson's disease physiotherapy; unrelated to CKD |
| NCT06295263 | non_match |  | Parkinson's disease AI diagnosis; unrelated to CKD |
| NCT07157735 | non_match |  | Parkinson's disease drug trial; unrelated to CKD |
| NCT05843084 | non_match |  | Parkinson's disease DBS MRI study; unrelated to CKD |
| NCT06777134 | non_match |  | Multiple sclerosis pelvic floor study; female only; unrelated to CKD |
| NCT07353216 | non_match |  | Relapsing multiple sclerosis treatment; unrelated to CKD |
| NCT06394310 | non_match |  | Multiple sclerosis dry needling study; unrelated to CKD |
| NCT06920524 | non_match |  | Spasticity botulinum toxin study; unrelated to CKD |
| NCT04721717 | non_match |  | Paralysis writing workshop; unrelated to CKD |
| NCT04047628 | non_match |  | Multiple sclerosis stem cell transplant; unrelated to CKD |
| NCT05849467 | non_match |  | Multiple sclerosis/PML imaging study; unrelated to CKD |
| NCT04634994 | non_match |  | Progressive MS synaptic density PET study; unrelated to CKD |
| NCT07137624 | non_match |  | Multiple sclerosis gait intervention; unrelated to CKD |
| NCT07492667 | non_match |  | Multiple sclerosis diagnostic criteria study; unrelated to CKD |
| NCT07461987 | non_match |  | Multiple sclerosis exercise study; female only; unrelated to CKD |
| NCT07355387 | non_match |  | Multiple sclerosis balance intervention; unrelated to CKD |
| NCT02989298 | non_match |  | ESRD peritoneal dialysis registry; patient is stage 3b not ESRD |
| NCT04741646 | non_match |  | Pediatric CKD phosphate binder study; age 6-18 only |
| NCT01531257 | non_match |  | Kidney transplant recipients study; patient not transplanted |
| NCT04654000 | non_match |  | Calciphylaxis in hemodialysis patients; patient not on dialysis |
| NCT05465044 | non_match |  | CKD stage 5 ESRD dialysis initiation; patient is stage 3b |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis; age 2-18 only |
| NCT07206524 | non_match |  | Hemodialysis thromboinflammation study; patient not on dialysis |
| NCT07241390 | match | ✓ | CKD with ASCVD/T2D target; patient has CKD and T2D; age ≥50 fits |
| NCT05753020 | non_match |  | Advanced CKD eGFR<25; age≥75; patient eGFR 38, age 60 |
| NCT03836482 | non_match |  | Acute-on-chronic heart failure ICU study; unrelated to CKD |
| NCT06572215 | non_match |  | Sickle cell nephropathy or kidney donors only; patient has T2D CKD |
| NCT06677437 | non_match |  | Pre-transplant endovascular study; patient not awaiting transplant |
| NCT05858437 | non_match |  | Pediatric CKD stage 5 hemodialysis; age 12-20 only |
| NCT06360380 | ambiguous |  | Heart failure with CKD stage 2+ fluid overload; patient lacks HF diagnosis |
| NCT06400927 | non_match |  | Newly diagnosed heart failure management; patient lacks HF diagnosis |
| NCT05146336 | non_match |  | CytoSorb critical care registry; septic shock; unrelated to CKD |
| NCT05636176 | non_match |  | Heart failure preserved EF trial; patient lacks heart failure diagnosis |
| NCT04237701 | non_match |  | Heart failure registry, not CKD condition |
| NCT05486000 | non_match |  | Left heart failure trial, not CKD |
| NCT07318103 | non_match |  | Heart failure fluid retention trial, not CKD |
| NCT07385417 | non_match |  | Atrial fibrillation/HFpEF trial, not CKD |
| NCT06937827 | non_match |  | HFpEF readmission trial, not CKD |
| NCT04441203 | non_match |  | Chronic heart failure trial, not CKD |
| NCT07489105 | non_match |  | Heart failure yoga trial, not CKD |
| NCT05582044 | non_match |  | HFpEF exercise trial, not CKD |
| NCT06023589 | non_match |  | Pediatric asthma trial, wrong disease and age |
| NCT06621056 | non_match |  | Asthma exacerbations cohort, not CKD |
| NCT07320066 | non_match |  | Asthma rehabilitation trial, not CKD |
| NCT07508280 | non_match |  | Asthma exercise trial, not CKD |
| NCT05114096 | non_match |  | Preterm birth trial; female only, patient is male |
| NCT05632588 | non_match |  | Pediatric near-fatal asthma, wrong disease and age |
| NCT04763447 | non_match |  | Severe allergic asthma trial, not CKD |
| NCT07129616 | non_match |  | Pediatric asthma monitoring, not CKD |
| NCT05999032 | non_match |  | Pediatric asthma program, wrong disease and age |
| NCT03505216 | non_match |  | Pediatric airway cohort, wrong disease and age |
| NCT06837922 | non_match |  | Asthma monoclonal antibody trial, not CKD |
| NCT06902766 | non_match |  | Pediatric asthma digital management, not CKD |
| NCT06236880 | non_match |  | Major depressive disorder trial, not CKD |
| NCT05973851 | non_match |  | Major depressive disorder trial, not CKD |
| NCT07115628 | non_match |  | MDD/TMS trial, not CKD |
| NCT07041073 | non_match |  | MDD neurofeedback trial, not CKD |
| NCT06793397 | non_match |  | MDD psilocybin trial, not CKD |
| NCT06045897 | non_match |  | Psychotic disorders EEG trial, not CKD |
| NCT06443216 | non_match |  | MDD sleep modulation trial, not CKD |
| NCT07528014 | non_match |  | Depressed mood trial, not CKD |
| NCT06780917 | non_match |  | MDD/MCI cognitive assessment, not CKD |
| NCT05480150 | non_match |  | Bipolar/MDD study, not CKD |
| NCT07050355 | non_match |  | Post-stroke depression/walking trial, not CKD |
| NCT06072898 | non_match |  | Psilocybin depression trial, not CKD |

## p_hf — Cardiac — Heart failure, 66M, HFrEF (LVEF 32)

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension study, not heart failure. |
| NCT07580014 | non_match |  | Glaucoma/ocular study, unrelated to heart failure. |
| NCT05460416 | non_match |  | Embryo transfer/preeclampsia, female only, unrelated to HF. |
| NCT06791668 | non_match |  | Preeclampsia, female only, unrelated to heart failure. |
| NCT06632379 | non_match |  | Postpartum hypertension, female only, unrelated to HF. |
| NCT07176260 | non_match |  | Pre-capillary pulmonary hypertension, not heart failure. |
| NCT06139523 | non_match |  | Pediatric OCT retinal imaging, unrelated to heart failure. |
| NCT04532489 | non_match |  | PET imaging radiotracer study, healthy controls, unrelated to HF. |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension cohort, not heart failure. |
| NCT07041281 | non_match |  | Female only, pregnancy-associated hypertension, excludes LVEF<50% — patient has LVEF 32. |
| NCT06877234 | non_match |  | Essential hypertension device study, age limit 65, patient is 66. |
| NCT05566002 | non_match |  | Pulmonary hypertension AI evaluation, not heart failure. |
| NCT02770066 | non_match |  | Renovascular hypertension/renal angioplasty, not heart failure. |
| NCT05611268 | non_match |  | Eisenmenger syndrome, unrelated to HFrEF. |
| NCT06511479 | non_match |  | Female only, hypertension mindfulness study, not HF. |
| NCT05795335 | non_match |  | Breast cancer CDK4/6 inhibitors, unrelated to heart failure. |
| NCT05056350 | non_match |  | Breast cancer return-to-work, female only, unrelated to HF. |
| NCT06188520 | non_match |  | Breast cancer, female only, unrelated to heart failure. |
| NCT07347600 | non_match |  | Breast cancer inavolisib study, unrelated to heart failure. |
| NCT05216432 | non_match |  | PIK3CA mutation solid tumors, unrelated to heart failure. |
| NCT06123988 | non_match |  | Breast cancer fasting/exercise, female only, unrelated to HF. |
| NCT06111417 | non_match |  | Breast cancer BRCA1/2 screening, unrelated to heart failure. |
| NCT07285382 | non_match |  | Breast cancer CDK4/6 inhibitor trial, female only, unrelated to HF. |
| NCT06686459 | non_match |  | Breast cancer radiotherapy, female only, unrelated to HF. |
| NCT06032390 | non_match |  | Breast cancer mammography screening, female only, unrelated to HF. |
| NCT03909282 | non_match |  | DCIS breast cancer, female only, unrelated to heart failure. |
| NCT04265937 | non_match |  | Breast cancer genetic susceptibility study, unrelated to HF. |
| NCT06330064 | non_match |  | Solid tumor oncology study, unrelated to heart failure. |
| NCT07257809 | non_match |  | Breast cancer T-DM1 thrombocytopenia, unrelated to heart failure. |
| NCT05787834 | non_match |  | Breast/cancer respiratory muscle training, unrelated to HF. |
| NCT07591857 | non_match |  | Breast cancer cognitive impairment, female only, unrelated to HF. |
| NCT07101601 | non_match |  | Advanced breast cancer phase 1, unrelated to heart failure. |
| NCT06906601 | non_match |  | Breast cancer preoperative tracking, female only, unrelated to HF. |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms, unrelated to heart failure. |
| NCT03749980 | non_match |  | Von Hippel-Lindau disease registry, unrelated to heart failure. |
| NCT01496625 | non_match |  | Retinal disease biorepository, unrelated to heart failure. |
| NCT07171905 | non_match |  | VHL carbonic anhydrase IX study, unrelated to heart failure. |
| NCT00001238 | non_match |  | VHL kidney cancer study, unrelated to heart failure. |
| NCT05424016 | non_match |  | VHL hemangioblastoma propranolol trial; propranolol contraindicated in HF but this is VHL disease, not HF. |
| NCT06194669 | non_match |  | VHL pre-malignant kidney study, unrelated to heart failure. |
| NCT04924075 | non_match |  | Pheochromocytoma/paraganglioma/VHL belzutifan, unrelated to HF. |
| NCT05955014 | non_match |  | VHL disease data collection, unrelated to heart failure. |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumor screening, unrelated to HF. |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumors, unrelated to heart failure. |
| NCT07167329 | non_match |  | VHL belzutifan real-world study, unrelated to heart failure. |
| NCT06553339 | non_match |  | VHL/ccRCC HS-10516 study, unrelated to heart failure. |
| NCT07557225 | non_match |  | CAIX PET/CT imaging for renal cancer, unrelated to HF. |
| NCT06573723 | non_match |  | Rare disease registry; hypertrophic cardiomyopathy listed but not HFrEF/heart failure. |
| NCT03050268 | non_match |  | Childhood cancer predisposition genetics, unrelated to heart failure. |
| NCT07405164 | non_match |  | VHL belzutifan extension study, unrelated to heart failure. |
| NCT06951646 | non_match |  | NSCLC trial, completely different disease from heart failure |
| NCT06939127 | non_match |  | NSCLC neoadjuvant trial, unrelated to heart failure |
| NCT07247227 | non_match |  | NSCLC trial, unrelated to heart failure |
| NCT07510724 | non_match |  | Lung cancer trial, unrelated to heart failure |
| NCT06467500 | non_match |  | NSCLC trial, unrelated to heart failure |
| NCT05363319 | non_match |  | NSCLC observational study, unrelated to heart failure |
| NCT05060796 | non_match |  | NSCLC CAR-T trial, unrelated to heart failure |
| NCT05873686 | non_match |  | Advanced solid tumors oncology trial, unrelated to heart failure |
| NCT03786003 | non_match |  | NSCLC surgical trial, unrelated to heart failure |
| NCT06730503 | non_match |  | NSCLC immunotherapy biomarker study, unrelated to heart failure |
| NCT07111520 | non_match |  | NSCLC trial, unrelated to heart failure |
| NCT06224387 | non_match |  | Solid tumor oncology trial, unrelated to heart failure |
| NCT06055465 | non_match |  | NSCLC neoadjuvant trial, unrelated to heart failure |
| NCT05234307 | non_match |  | NSCLC trial, unrelated to heart failure |
| NCT06248606 | non_match |  | NSCLC KRAS-mutated trial, unrelated to heart failure |
| NCT06037733 | non_match |  | NSCLC radiotherapy trial, unrelated to heart failure |
| NCT07006727 | non_match |  | SCLC trial, unrelated to heart failure |
| NCT05600400 | non_match |  | Prostate cancer radiotherapy trial, unrelated to heart failure |
| NCT07450599 | non_match |  | Prostate cancer trial, unrelated to heart failure |
| NCT06613100 | non_match |  | Prostate cancer trial, unrelated to heart failure |
| NCT06449781 | non_match |  | Prostate cancer trial, unrelated to heart failure |
| NCT04992728 | non_match |  | Prostate cancer MRI study, unrelated to heart failure |
| NCT03802851 | non_match |  | Prostate cancer LUTS trial, unrelated to heart failure |
| NCT06392737 | non_match |  | Prostate cancer biopsy study, unrelated to heart failure |
| NCT07180381 | non_match |  | Prostate cancer imaging study, unrelated to heart failure |
| NCT05019846 | non_match |  | Prostate cancer radiotherapy trial, unrelated to heart failure |
| NCT07427043 | non_match |  | Prostatectomy analgesia trial, unrelated to heart failure |
| NCT06288113 | non_match |  | Metastatic castration-resistant prostate cancer trial, unrelated to heart failure |
| NCT06756334 | non_match |  | Prostate cancer imaging study, unrelated to heart failure |
| NCT06773598 | non_match |  | Prostate cancer MRI/ML study, unrelated to heart failure |
| NCT05313815 | non_match |  | Prostate cancer radiotherapy trial, unrelated to heart failure |
| NCT06617923 | non_match |  | Ovarian cancer trial, wrong disease and sex |
| NCT06842524 | non_match |  | PCOS trial, wrong disease and sex |
| NCT06693596 | non_match |  | Adnexal mass in young females, wrong disease and sex |
| NCT05444270 | non_match |  | Recurrent ovarian cancer trial, wrong disease and sex |
| NCT06775470 | non_match |  | Ovarian cancer trial, wrong disease and sex |
| NCT05470920 | non_match |  | Ovarian/pancreatic cancer genetic testing, unrelated to heart failure |
| NCT07303894 | non_match |  | Ovarian cancer trial, wrong disease and sex |
| NCT06564428 | non_match |  | Ovarian cancer cohort study, wrong disease and sex |
| NCT07129434 | non_match |  | PCOS trial, wrong disease and sex |
| NCT06856499 | non_match |  | Ovarian cancer trial, wrong disease and sex |
| NCT06305299 | non_match |  | Ovarian cancer CAR-T trial, wrong disease and sex |
| NCT07138222 | non_match |  | Melanoma trial, unrelated to heart failure |
| NCT06709872 | non_match |  | Ovarian cancer biomarker study, wrong disease and sex |
| NCT05502016 | non_match |  | Type 2 diabetes self-management, unrelated to heart failure |
| NCT06852950 | non_match |  | Diabetes glucose monitoring trial, unrelated to heart failure |
| NCT06842108 | non_match |  | Type 2 diabetes cardiopulmonary study; excludes cardiovascular diseases |
| NCT07036796 | non_match |  | Diabetic peripheral neuropathy trial, unrelated to heart failure |
| NCT06572345 | non_match |  | Pediatric obesity/T2DM trial, wrong age and disease |
| NCT06337812 | non_match |  | HFpEF trial; patient has HFrEF (LVEF 32%), clear exclusion |
| NCT07196371 | non_match |  | Type 2 diabetes trial, not heart failure; age limit 64 excludes patient |
| NCT06115265 | non_match |  | Type 2 diabetes/ketogenic diet; excludes known cardiovascular disease |
| NCT06180837 | non_match |  | Sleep/lifestyle study, age limit 45 excludes 66-year-old |
| NCT06798181 | non_match |  | Type 2 diabetes neuropathic pain study, not heart failure |
| NCT07187830 | non_match |  | CKD in type 2 diabetes, not heart failure |
| NCT05822544 | non_match |  | Healthy subjects only; eGFR requirement ≥80, patient has 58 |
| NCT06080425 | non_match |  | Type 2 diabetes in rural Kentucky, not heart failure |
| NCT02836808 | non_match |  | Explicitly excludes heart failure NYHA III-IV patients |
| NCT07216508 | non_match |  | Liver transplant glycemic control, not heart failure |
| NCT05539196 | non_match |  | Parkinson's disease pallidotomy registry, not heart failure |
| NCT06098612 | non_match |  | Parkinson's disease PET imaging, not heart failure |
| NCT07630545 | non_match |  | Parkinson's disease Phase 1, healthy volunteers focus |
| NCT06467695 | non_match |  | Parkinson's disease tDCS study, age limit 65 excludes patient |
| NCT06835595 | non_match |  | Parkinson's disease TMS biomarker study, not heart failure |
| NCT06133283 | non_match |  | Parkinson's disease exercise/VR study, not heart failure |
| NCT04650932 | non_match |  | Parkinson's disease DBS study, not heart failure |
| NCT03551392 | non_match |  | Parkinson's/aging cognition study, not heart failure |
| NCT06490809 | non_match |  | Parkinson's disease physiotherapy, not heart failure |
| NCT06295263 | non_match |  | Parkinson's disease AI diagnosis study, not heart failure |
| NCT07157735 | non_match |  | Parkinson's disease anti-inflammatory trial, not heart failure |
| NCT05843084 | non_match |  | Parkinson's disease DBS MRI study, not heart failure |
| NCT06777134 | non_match |  | Multiple sclerosis pelvic floor study, female only |
| NCT07353216 | non_match |  | Relapsing multiple sclerosis trial, not heart failure |
| NCT06394310 | non_match |  | Multiple sclerosis dry needling, not heart failure |
| NCT06920524 | non_match |  | Spasticity botulinum toxin injection, not heart failure |
| NCT04721717 | non_match |  | Paralysis writing workshop, not heart failure |
| NCT04047628 | non_match |  | Multiple sclerosis stem cell transplant, not heart failure |
| NCT05849467 | non_match |  | Multiple sclerosis/PML imaging study, not heart failure |
| NCT04634994 | non_match |  | Progressive multiple sclerosis PET study, not heart failure |
| NCT07137624 | non_match |  | Multiple sclerosis gait study; excludes serious heart conditions |
| NCT07492667 | non_match |  | Multiple sclerosis diagnostic criteria study, not heart failure |
| NCT07461987 | non_match |  | Multiple sclerosis exercise study, female only aged 20-45 |
| NCT07355387 | non_match |  | Multiple sclerosis balance intervention, not heart failure |
| NCT02989298 | non_match |  | Peritoneal dialysis ESRD registry, not heart failure |
| NCT04741646 | non_match |  | Pediatric CKD phosphate binder study, ages 6-18 only |
| NCT01531257 | non_match |  | Kidney transplant monitoring study, not heart failure |
| NCT04654000 | non_match |  | Calciphylaxis/hemodialysis study, not heart failure |
| NCT05465044 | non_match |  | ESRD hemodialysis trial, not heart failure |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis study, ages 2-18 only |
| NCT07206524 | non_match |  | Hemodialysis thromboinflammation study, not heart failure |
| NCT07241390 | non_match |  | Excludes NYHA Class IV; patient is NYHA III but targets ASCVD/T2D, not HF |
| NCT05753020 | non_match |  | Advanced CKD (eGFR<25) decision tool; patient's eGFR=58 excludes |
| NCT03836482 | non_match |  | LVEF ≤25% required; patient's LVEF=32% excludes them |
| NCT06572215 | non_match |  | Sickle cell nephropathy or kidney donation study, not heart failure |
| NCT06677437 | non_match |  | Kidney transplant vascular preparation, not heart failure |
| NCT05858437 | non_match |  | Pediatric CKD hemodialysis study, ages 12-20 only |
| NCT06360380 | match | ✓ | Chronic heart failure with fluid overload; age and condition match |
| NCT06400927 | non_match |  | Excludes known prior HF history; patient has established HF |
| NCT05146336 | non_match |  | Septic shock/critical care CytoSorb registry, not heart failure |
| NCT05636176 | non_match |  | HFmrEF/HFpEF trial; patient has HFrEF (LVEF 32%), different phenotype |
| NCT04237701 | match | ✓ | Heart failure registry, age 18+, no exclusions apply to patient |
| NCT05486000 | match | ✓ | Chronic left heart failure trial; HFrEF patient fits condition |
| NCT07318103 | match | ✓ | Heart failure fluid retention trial; patient has HF, age eligible |
| NCT07385417 | non_match |  | Requires HFpEF (EF>50%); patient has HFrEF with LVEF 32% |
| NCT06937827 | non_match |  | HFpEF-specific trial; patient has HFrEF (LVEF 32%) |
| NCT04441203 | match | ✓ | NYHA III HF trial; patient meets NYHA III criterion |
| NCT07489105 | match | ✓ | Heart failure, age 55+; patient is 66 with HF diagnosis |
| NCT05582044 | non_match |  | Requires EF≥50% (HFpEF); patient has LVEF 32% (HFrEF) |
| NCT06023589 | non_match |  | Pediatric asthma trial; completely different disease and age |
| NCT06621056 | non_match |  | Asthma exacerbations study; different disease entirely |
| NCT07320066 | non_match |  | Asthma rehabilitation study; different disease entirely |
| NCT07508280 | non_match |  | Asthma exercise trial; different disease entirely |
| NCT05114096 | non_match |  | Preterm birth trial, female only; patient is male with HF |
| NCT05632588 | non_match |  | Pediatric near-fatal asthma; different disease and age group |
| NCT04763447 | non_match |  | Severe allergic asthma trial; different disease entirely |
| NCT07129616 | non_match |  | Pediatric asthma monitoring; different disease and age group |
| NCT05999032 | non_match |  | Pediatric asthma ages 2-12; different disease and age |
| NCT03505216 | non_match |  | Pediatric asthma cohort ages 0-16; different disease |
| NCT06837922 | non_match |  | Asthma monoclonal antibody trial; different disease |
| NCT06902766 | non_match |  | Pediatric asthma digital management; different disease |
| NCT06236880 | non_match |  | Major depressive disorder trial; different disease entirely |
| NCT05973851 | non_match |  | Major depressive disorder trial; different disease entirely |
| NCT07115628 | non_match |  | MDD/TMS trial; different disease entirely |
| NCT07041073 | non_match |  | Major depression neurofeedback; different disease entirely |
| NCT06793397 | non_match |  | MDD psilocybin trial; different disease entirely |
| NCT06045897 | non_match |  | Psychotic disorders EEG study; different disease entirely |
| NCT06443216 | non_match |  | Major depressive disorder sleep trial; different disease |
| NCT07528014 | non_match |  | Depressed mood esketamine/TMS trial; different disease |
| NCT06780917 | non_match |  | MCI/MDD cognitive assessment; different disease |
| NCT05480150 | non_match |  | Bipolar/MDD longitudinal study; different disease |
| NCT07050355 | non_match |  | Post-stroke depression walking trial; different disease |
| NCT06072898 | non_match |  | Psilocybin depression neuroimaging trial; different disease |

## p_asthma — Pulmonary — Asthma, 29F, moderate-severe

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension study, not asthma |
| NCT07580014 | non_match |  | Glaucoma/ocular study, unrelated to asthma |
| NCT05460416 | non_match |  | Frozen embryo transfer/preeclampsia, not asthma |
| NCT06791668 | non_match |  | Severe preeclampsia treatment, not asthma |
| NCT06632379 | non_match |  | Postpartum cardiovascular risk, not asthma |
| NCT07176260 | non_match |  | Pre-capillary pulmonary hypertension, not asthma |
| NCT06139523 | non_match |  | Pediatric OCT imaging/retinal disease, not asthma |
| NCT04532489 | non_match |  | PET imaging of adrenal cholesterol, not asthma |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension cohort, not asthma |
| NCT07041281 | non_match |  | Pregnancy-associated hypertension, not asthma |
| NCT06877234 | non_match |  | Essential hypertension treatment, not asthma |
| NCT05566002 | non_match |  | Pulmonary hypertension AI evaluation, not asthma |
| NCT02770066 | non_match |  | Renovascular hypertension registry, not asthma |
| NCT05611268 | non_match |  | Eisenmenger syndrome, not asthma |
| NCT06511479 | non_match |  | Hypertension in Black women, not asthma |
| NCT05795335 | non_match |  | HR+ breast cancer CDK4/6 inhibitors, not asthma |
| NCT05056350 | non_match |  | Breast cancer return-to-work program, not asthma |
| NCT06188520 | non_match |  | ER+/HER2- advanced breast cancer trial, not asthma |
| NCT07347600 | non_match |  | PIK3CA-mutated breast cancer, not asthma |
| NCT05216432 | non_match |  | PIK3CA mutation solid tumors, not asthma |
| NCT06123988 | non_match |  | HR+ advanced breast cancer exercise/fasting, not asthma |
| NCT06111417 | non_match |  | BRCA1/2 screening for breast cancer, not asthma |
| NCT07285382 | non_match |  | HR+/HER2- advanced breast cancer treatment, not asthma |
| NCT06686459 | non_match |  | Invasive breast cancer radiotherapy study, not asthma |
| NCT06032390 | non_match |  | AI mammography screening, not asthma |
| NCT03909282 | non_match |  | Ductal carcinoma in situ breast, not asthma |
| NCT04265937 | non_match |  | Breast cancer genetic susceptibility, not asthma |
| NCT06330064 | non_match |  | Recurrent/metastatic solid tumors, not asthma |
| NCT07257809 | non_match |  | Breast cancer T-DM1 thrombocytopenia, not asthma |
| NCT05787834 | non_match |  | Breast/thoracic cancer chemotherapy, not asthma |
| NCT07591857 | non_match |  | Breast cancer cognitive impairment teleintervention, not asthma |
| NCT07101601 | non_match |  | Advanced breast cancer phase 1, not asthma |
| NCT06906601 | non_match |  | Breast cancer surgical localization, not asthma |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms genetics, not asthma |
| NCT03749980 | non_match |  | Von Hippel-Lindau disease, not asthma |
| NCT01496625 | non_match |  | Retinal disease biorepository, not asthma |
| NCT07171905 | non_match |  | VHL disease carbonic anhydrase IX, not asthma |
| NCT00001238 | non_match |  | VHL/kidney cancer genetics, not asthma |
| NCT05424016 | non_match |  | VHL CNS hemangioblastoma propranolol; excludes COPD/asthma |
| NCT06194669 | non_match |  | VHL renal cell carcinoma mechanisms, not asthma |
| NCT04924075 | non_match |  | Pheochromocytoma/paraganglioma/VHL belzutifan, not asthma |
| NCT05955014 | non_match |  | Von Hippel-Lindau disease data collection, not asthma |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumor screening, not asthma |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumors, not asthma |
| NCT07167329 | non_match |  | VHL syndrome belzutifan real-world study, not asthma |
| NCT06553339 | non_match |  | VHL/clear cell RCC HS-10516 trial, not asthma |
| NCT07557225 | non_match |  | CAIX-expressing tumors PET imaging, not asthma |
| NCT06573723 | non_match |  | Rare disease registry including VHL, not asthma |
| NCT03050268 | non_match |  | Childhood cancer predisposition genetics, not asthma |
| NCT07405164 | non_match |  | VHL disease belzutifan extension study, not asthma |
| NCT06951646 | non_match |  | NSCLC trial, completely different disease from asthma |
| NCT06939127 | non_match |  | NSCLC neoadjuvant trial, not asthma |
| NCT07247227 | non_match |  | NSCLC trial, not asthma |
| NCT07510724 | non_match |  | Lung cancer trial, not asthma |
| NCT06467500 | non_match |  | NSCLC trial, not asthma |
| NCT05363319 | non_match |  | NSCLC observational study, not asthma |
| NCT05060796 | non_match |  | NSCLC CAR-T trial, not asthma |
| NCT05873686 | non_match |  | Advanced solid tumors trial, not asthma |
| NCT03786003 | non_match |  | NSCLC surgical trial, not asthma |
| NCT06730503 | non_match |  | Lung cancer immunotherapy study, not asthma |
| NCT07111520 | non_match |  | NSCLC trial, not asthma |
| NCT06224387 | non_match |  | Solid tumors trial, not asthma |
| NCT06055465 | non_match |  | NSCLC neoadjuvant trial, not asthma |
| NCT05234307 | non_match |  | Metastatic NSCLC trial, not asthma |
| NCT06248606 | non_match |  | KRAS-mutated NSCLC trial, not asthma |
| NCT06037733 | non_match |  | Advanced NSCLC radiotherapy trial, not asthma |
| NCT07006727 | non_match |  | Small cell lung carcinoma trial, not asthma |
| NCT05600400 | non_match |  | Prostate cancer radiotherapy trial, wrong disease and sex |
| NCT07450599 | non_match |  | Prostate cancer trial, wrong disease and sex |
| NCT06613100 | non_match |  | Prostate cancer trial, wrong disease and sex |
| NCT06449781 | non_match |  | Prostate cancer trial, wrong disease and sex |
| NCT04992728 | non_match |  | Prostate cancer imaging trial, wrong disease and sex |
| NCT03802851 | non_match |  | Prostate cancer/LUTS trial, not asthma |
| NCT06392737 | non_match |  | Prostate cancer biopsy trial, wrong disease and sex |
| NCT07180381 | non_match |  | Prostate cancer imaging trial, wrong disease and sex |
| NCT05019846 | non_match |  | Prostate cancer radiotherapy trial, wrong disease and sex |
| NCT07427043 | non_match |  | Prostate surgery trial, wrong disease and sex |
| NCT06288113 | non_match |  | Castration-resistant prostate cancer trial, wrong disease and sex |
| NCT06756334 | non_match |  | Prostate cancer imaging trial, wrong disease and sex |
| NCT06773598 | non_match |  | Prostate cancer MRI trial, not asthma |
| NCT05313815 | non_match |  | Prostate cancer radiotherapy trial, wrong disease and sex |
| NCT06617923 | non_match |  | Ovarian cancer trial, not asthma |
| NCT06842524 | non_match |  | PCOS trial, not asthma |
| NCT06693596 | non_match |  | Adnexal mass in patients ≤20 years, not asthma |
| NCT05444270 | non_match |  | Ovarian cancer trial, not asthma |
| NCT06775470 | non_match |  | Ovarian cancer BRCA study, not asthma |
| NCT05470920 | non_match |  | Ovarian/pancreatic cancer genetic testing trial, not asthma |
| NCT07303894 | non_match |  | Ovarian cancer trial, not asthma |
| NCT06564428 | non_match |  | Hereditary ovarian cancer study, not asthma |
| NCT07129434 | non_match |  | PCOS and obesity trial, not asthma |
| NCT06856499 | non_match |  | Ovarian cancer trial, not asthma |
| NCT06305299 | non_match |  | Ovarian cancer CAR-T trial, not asthma |
| NCT07138222 | non_match |  | Melanoma trial, not asthma |
| NCT06709872 | non_match |  | Ovarian cancer biomarker trial, not asthma |
| NCT05502016 | non_match |  | Type 2 diabetes self-management trial, not asthma |
| NCT06852950 | non_match |  | Type 2 diabetes glucose monitoring trial, not asthma |
| NCT06842108 | non_match |  | Type 2 diabetes cardiopulmonary trial, not asthma |
| NCT07036796 | non_match |  | Diabetic peripheral neuropathy trial, not asthma |
| NCT06572345 | non_match |  | Pediatric obesity/T2DM trial, wrong age and disease |
| NCT06337812 | non_match |  | Type 2 diabetes and heart failure trial, not asthma |
| NCT07196371 | non_match |  | Type 2 diabetes trial, not asthma |
| NCT06115265 | non_match |  | Type 2 diabetes/prediabetes trial, not asthma |
| NCT06180837 | non_match |  | Sleep and cardiometabolic risk, not asthma |
| NCT06798181 | non_match |  | Type 2 diabetes neuropathic pain, not asthma |
| NCT07187830 | non_match |  | CKD with T2DM, not asthma |
| NCT05822544 | non_match |  | Healthy subjects Phase 1, patient has active disease |
| NCT06080425 | non_match |  | Type 2 diabetes in rural Kentucky, not asthma |
| NCT02836808 | non_match |  | Type 2 diabetes management trial, not asthma |
| NCT07216508 | non_match |  | Liver transplant glycemic control, not asthma |
| NCT05539196 | non_match |  | Parkinson's disease pallidotomy registry, not asthma |
| NCT06098612 | non_match |  | Parkinson's disease PET imaging, not asthma |
| NCT07630545 | non_match |  | Parkinson's disease Phase 1, not asthma |
| NCT06467695 | non_match |  | Parkinson's disease with depression, not asthma |
| NCT06835595 | non_match |  | Parkinson's disease cognitive biomarker, not asthma |
| NCT06133283 | non_match |  | Parkinson's disease exercise/VR, not asthma |
| NCT04650932 | non_match |  | Parkinson's disease DBS, not asthma |
| NCT03551392 | non_match |  | Parkinson's disease aging cognition, not asthma |
| NCT06490809 | non_match |  | Parkinson's disease physiotherapy, not asthma |
| NCT06295263 | non_match |  | Parkinson's disease AI diagnosis, not asthma |
| NCT07157735 | non_match |  | Parkinson's disease anti-inflammatory, not asthma |
| NCT05843084 | non_match |  | Parkinson's disease DBS MRI, not asthma |
| NCT06777134 | non_match |  | Multiple sclerosis pelvic floor, not asthma |
| NCT07353216 | non_match |  | Relapsing multiple sclerosis, not asthma |
| NCT06394310 | non_match |  | Multiple sclerosis spasticity, not asthma |
| NCT06920524 | non_match |  | Spasticity from neurological disease, not asthma |
| NCT04721717 | non_match |  | Paralysis/spinal cord injury, not asthma |
| NCT04047628 | non_match |  | Relapsing multiple sclerosis HSCT, not asthma |
| NCT05849467 | non_match |  | Multiple sclerosis/PML imaging, not asthma |
| NCT04634994 | non_match |  | Progressive multiple sclerosis, not asthma |
| NCT07137624 | non_match |  | Multiple sclerosis gait, not asthma |
| NCT07492667 | non_match |  | Multiple sclerosis diagnostic criteria, not asthma |
| NCT07461987 | non_match |  | Multiple sclerosis exercise, not asthma |
| NCT07355387 | non_match |  | Multiple sclerosis balance intervention, not asthma |
| NCT02989298 | non_match |  | ESRD peritoneal dialysis registry, not asthma |
| NCT04741646 | non_match |  | Pediatric CKD phosphate binder, not asthma |
| NCT01531257 | non_match |  | Kidney transplant monitoring, not asthma |
| NCT04654000 | non_match |  | Calciphylaxis hemodialysis, not asthma |
| NCT05465044 | non_match |  | ESRD hemodialysis Veterans, not asthma |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis, not asthma |
| NCT07206524 | non_match |  | Hemodialysis dialysate study, not asthma |
| NCT07241390 | non_match |  | ASCVD/CKD cardiovascular outcomes, not asthma |
| NCT05753020 | non_match |  | Advanced CKD decision tool, not asthma |
| NCT03836482 | non_match |  | Acute on chronic heart failure ICU, not asthma |
| NCT06572215 | non_match |  | Sickle cell nephropathy kidney function, not asthma |
| NCT06677437 | non_match |  | Kidney transplant preparation, not asthma |
| NCT05858437 | non_match |  | Pediatric CKD stage 5D, not asthma |
| NCT06360380 | non_match |  | Heart failure fluid overload device, not asthma |
| NCT06400927 | non_match |  | Heart failure virtual assistant, not asthma |
| NCT05146336 | non_match |  | Septic shock critical care registry, not asthma |
| NCT05636176 | non_match |  | Heart failure with preserved EF, not asthma |
| NCT04237701 | non_match |  | Heart failure registry, not asthma. |
| NCT05486000 | non_match |  | Left heart failure treatment, not asthma. |
| NCT07318103 | non_match |  | Heart failure fluid retention trial, not asthma. |
| NCT07385417 | non_match |  | Atrial fibrillation/HFpEF trial, not asthma. |
| NCT06937827 | non_match |  | HFpEF readmission study, not asthma. |
| NCT04441203 | non_match |  | Chronic heart failure self-management, not asthma. |
| NCT07489105 | non_match |  | Heart failure yoga study, age 55+; not asthma. |
| NCT05582044 | non_match |  | HFpEF exercise tolerance study, not asthma. |
| NCT06023589 | non_match |  | Asthma trial but ages 5-11 only; patient is 29. |
| NCT06621056 | match | ✓ | Asthma exacerbations cohort; age 18-80, patient qualifies. |
| NCT07320066 | non_match |  | Requires severe persistent non-allergic asthma; patient has allergic asthma. |
| NCT07508280 | non_match |  | Age range 30-50; patient is 29, clearly excluded. |
| NCT05114096 | non_match |  | Preterm birth/corticosteroids trial; patient not pregnant. |
| NCT05632588 | non_match |  | Near fatal asthma in children ages 5-15; patient is 29. |
| NCT04763447 | non_match |  | Requires prior omalizumab treatment for severe allergic asthma; no such history stated. |
| NCT07129616 | non_match |  | Pediatric asthma monitoring; ages 5-17 only. |
| NCT05999032 | non_match |  | Pediatric asthma ages 2-12; patient is 29. |
| NCT03505216 | non_match |  | Paediatric airway cohort ages 0-16; patient is 29. |
| NCT06837922 | match | ✓ | Phase 3 asthma trial; age 12-75, moderate-severe asthma qualifies. |
| NCT06902766 | non_match |  | Pediatric asthma ages 4-12; patient is 29. |
| NCT06236880 | non_match |  | Major depressive disorder trial, not asthma. |
| NCT05973851 | non_match |  | Major depressive disorder trial, not asthma. |
| NCT07115628 | non_match |  | Major depressive disorder/TMS trial, not asthma. |
| NCT07041073 | non_match |  | Major depressive disorder neurofeedback trial, not asthma. |
| NCT06793397 | non_match |  | Major depressive disorder trial, not asthma. |
| NCT06045897 | non_match |  | Psychotic disorders/at-risk mental states, not asthma. |
| NCT06443216 | non_match |  | Major depressive disorder sleep modulation; not asthma. |
| NCT07528014 | non_match |  | Depressed mood treatment trial, not asthma. |
| NCT06780917 | non_match |  | MCI/MDD cognitive assessment; age 60+, not asthma. |
| NCT05480150 | non_match |  | Bipolar/MDD longitudinal study, not asthma. |
| NCT07050355 | non_match |  | Post-stroke depression/walking rehabilitation, not asthma. |
| NCT06072898 | non_match |  | Psilocybin for depression neuroimaging trial, not asthma. |

## p_mdd — Psych — Major depressive disorder, 42F

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT06443580 | non_match |  | Pulmonary hypertension study, not MDD |
| NCT07580014 | non_match |  | Glaucoma study, not MDD |
| NCT05460416 | non_match |  | Frozen embryo transfer/preeclampsia, not MDD |
| NCT06791668 | non_match |  | Severe preeclampsia treatment, not MDD |
| NCT06632379 | non_match |  | Postpartum hypertension/statin trial, not MDD |
| NCT07176260 | non_match |  | Pulmonary hypertension, not MDD |
| NCT06139523 | non_match |  | Pediatric OCT imaging/retinal disease, not MDD |
| NCT04532489 | non_match |  | PET imaging radiotracer study, not MDD |
| NCT06998329 | non_match |  | Pulmonary arterial hypertension cohort, not MDD |
| NCT07041281 | non_match |  | Pregnancy-associated hypertension, not MDD |
| NCT06877234 | non_match |  | Essential hypertension treatment, not MDD |
| NCT05566002 | non_match |  | Pulmonary hypertension AI evaluation, not MDD |
| NCT02770066 | non_match |  | Renovascular hypertension registry, not MDD |
| NCT05611268 | non_match |  | Eisenmenger syndrome, not MDD |
| NCT06511479 | non_match |  | Hypertension in Black women; excludes severe depression (CES-D≥16), different condition |
| NCT05795335 | non_match |  | Breast cancer CDK4/6 inhibitor study, not MDD |
| NCT05056350 | non_match |  | Breast cancer return-to-work study, not MDD |
| NCT06188520 | non_match |  | ER+/HER2- advanced breast cancer, not MDD |
| NCT07347600 | non_match |  | HR+/HER2- advanced breast cancer, not MDD |
| NCT05216432 | non_match |  | PIK3CA mutation solid tumors, not MDD |
| NCT06123988 | non_match |  | Metastatic breast cancer fasting/exercise study, not MDD |
| NCT06111417 | non_match |  | BRCA1/2 screening for breast cancer, not MDD |
| NCT07285382 | non_match |  | HR+/HER2- advanced breast cancer CDK4/6, not MDD |
| NCT06686459 | non_match |  | Invasive breast cancer radiotherapy, not MDD |
| NCT06032390 | non_match |  | Breast cancer mammography screening AI, not MDD |
| NCT03909282 | non_match |  | Ductal carcinoma in situ breast trial, not MDD |
| NCT04265937 | non_match |  | Genetic susceptibility genes for breast cancer, not MDD |
| NCT06330064 | non_match |  | Solid tumors (I-DXd), not MDD |
| NCT07257809 | non_match |  | Breast cancer T-DM1 thrombocytopenia, not MDD |
| NCT05787834 | non_match |  | Respiratory muscle training during cancer, not MDD |
| NCT07591857 | non_match |  | Cancer-related cognitive impairment, not MDD |
| NCT07101601 | non_match |  | Advanced breast cancer phase 1, not MDD |
| NCT06906601 | non_match |  | Breast surgery preoperative tracking, not MDD |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms genetics, not MDD |
| NCT03749980 | non_match |  | Von Hippel-Lindau disease, not MDD |
| NCT01496625 | non_match |  | Retinal disease biorepository, not MDD |
| NCT07171905 | non_match |  | VHL disease carbonic anhydrase IX imaging, not MDD |
| NCT00001238 | non_match |  | VHL/renal cancer genetics study, not MDD |
| NCT05424016 | non_match |  | VHL CNS hemangioblastomas propranolol, not MDD |
| NCT06194669 | non_match |  | VHL kidney tubule somatic mutation study, not MDD |
| NCT04924075 | non_match |  | Pheochromocytoma/paraganglioma belzutifan, not MDD |
| NCT05955014 | non_match |  | Von Hippel-Lindau data collection, not MDD |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumors screening, not MDD |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumors, not MDD |
| NCT07167329 | non_match |  | VHL syndrome belzutifan real-world study, not MDD |
| NCT06553339 | non_match |  | VHL/clear cell RCC HS-10516, not MDD |
| NCT07557225 | non_match |  | CAIX PET/CT imaging for tumors, not MDD |
| NCT06573723 | non_match |  | Rare diseases registry (VHL, etc.), not MDD |
| NCT03050268 | non_match |  | Childhood cancer predisposition genetics, not MDD |
| NCT07405164 | non_match |  | VHL belzutifan extension study, not MDD |
| NCT06951646 | non_match |  | Lung cancer trial, not MDD |
| NCT06939127 | non_match |  | NSCLC trial, not MDD |
| NCT07247227 | non_match |  | NSCLC trial, not MDD |
| NCT07510724 | non_match |  | Lung cancer trial, not MDD |
| NCT06467500 | non_match |  | NSCLC trial, not MDD |
| NCT05363319 | non_match |  | NSCLC trial, not MDD |
| NCT05060796 | non_match |  | NSCLC CAR-T trial, not MDD |
| NCT05873686 | non_match |  | Advanced solid tumors, not MDD |
| NCT03786003 | non_match |  | NSCLC surgical trial, not MDD |
| NCT06730503 | non_match |  | Lung cancer immunotherapy trial, not MDD |
| NCT07111520 | non_match |  | NSCLC trial, not MDD |
| NCT06224387 | non_match |  | Solid tumors trial, not MDD |
| NCT06055465 | non_match |  | NSCLC trial, not MDD |
| NCT05234307 | non_match |  | NSCLC trial, not MDD |
| NCT06248606 | non_match |  | NSCLC trial, not MDD |
| NCT06037733 | non_match |  | NSCLC trial, not MDD |
| NCT07006727 | non_match |  | SCLC trial, not MDD |
| NCT05600400 | non_match |  | Prostate cancer trial; male only, not MDD |
| NCT07450599 | non_match |  | Prostate cancer trial; male only, not MDD |
| NCT06613100 | non_match |  | Prostate cancer trial; male only, not MDD |
| NCT06449781 | non_match |  | Prostate cancer trial; male only, not MDD |
| NCT04992728 | non_match |  | Prostate cancer imaging; male only, not MDD |
| NCT03802851 | non_match |  | Prostate cancer/LUTS trial, not MDD |
| NCT06392737 | non_match |  | Prostate cancer biopsy trial; male only, not MDD |
| NCT07180381 | non_match |  | Prostate cancer trial; male only, not MDD |
| NCT05019846 | non_match |  | Prostate cancer trial; male only, not MDD |
| NCT07427043 | non_match |  | Prostate surgery opioid trial; male only, not MDD |
| NCT06288113 | non_match |  | Prostate cancer trial; male only, not MDD |
| NCT06756334 | non_match |  | Prostate cancer imaging; male only, not MDD |
| NCT06773598 | non_match |  | Prostate cancer MRI trial, not MDD |
| NCT05313815 | non_match |  | Prostate cancer radiation trial; male only, not MDD |
| NCT06617923 | non_match |  | Ovarian cancer trial, not MDD |
| NCT06842524 | non_match |  | PCOS trial, not MDD |
| NCT06693596 | non_match |  | Adnexal mass in patients ≤20; not MDD |
| NCT05444270 | non_match |  | Recurrent ovarian cancer trial, not MDD |
| NCT06775470 | non_match |  | Ovarian cancer genetics study, not MDD |
| NCT05470920 | non_match |  | Ovarian/pancreatic cancer genetic testing trial, not MDD |
| NCT07303894 | non_match |  | Ovarian cancer anticoagulation trial, not MDD |
| NCT06564428 | non_match |  | Hereditary ovarian cancer cohort, not MDD |
| NCT07129434 | non_match |  | PCOS maternal intervention trial, not MDD |
| NCT06856499 | non_match |  | Ovarian cancer PARP inhibitor trial, not MDD |
| NCT06305299 | non_match |  | Ovarian cancer CAR-T trial, not MDD |
| NCT07138222 | non_match |  | Melanoma trial, not MDD |
| NCT06709872 | non_match |  | Ovarian cancer diagnostic trial, not MDD |
| NCT05502016 | non_match |  | Type 2 diabetes self-management trial, not MDD |
| NCT06852950 | non_match |  | Type 2 diabetes glucose monitoring trial, not MDD |
| NCT06842108 | non_match |  | Type 2 diabetes cardiopulmonary trial, not MDD |
| NCT07036796 | non_match |  | Diabetic peripheral neuropathy trial, not MDD |
| NCT06572345 | non_match |  | Pediatric obesity/T2DM trial; age 12-17, not MDD |
| NCT06337812 | non_match |  | T2DM/heart failure fiber supplement trial, not MDD |
| NCT07196371 | non_match |  | Type 2 diabetes trial, unrelated to MDD |
| NCT06115265 | non_match |  | Type 2 diabetes/metabolic trial, not MDD |
| NCT06180837 | non_match |  | Excludes major psychiatric illness; lifestyle/sleep study |
| NCT06798181 | non_match |  | Diabetic neuropathic pain, not MDD |
| NCT07187830 | non_match |  | CKD/T2DM trial, unrelated to MDD |
| NCT05822544 | non_match |  | Healthy subjects only; patient has active MDD |
| NCT06080425 | non_match |  | Type 2 diabetes trial, not MDD |
| NCT02836808 | non_match |  | Type 2 diabetes management trial, not MDD |
| NCT07216508 | non_match |  | Liver transplant glycemic control, not MDD |
| NCT05539196 | non_match |  | Parkinson's disease trial, not MDD |
| NCT06098612 | non_match |  | Parkinson's disease PET imaging, not MDD |
| NCT07630545 | non_match |  | Parkinson's disease Phase 1, not MDD |
| NCT06467695 | non_match |  | Parkinson's disease tDCS trial, not MDD |
| NCT06835595 | non_match |  | Parkinson's disease TMS biomarker, not MDD |
| NCT06133283 | non_match |  | Parkinson's disease exercise/VR trial, not MDD |
| NCT04650932 | non_match |  | Parkinson's disease DBS trial, not MDD |
| NCT03551392 | non_match |  | Aging/Parkinson's NIR trial, age 65-89 only |
| NCT06490809 | non_match |  | Parkinson's physiotherapy, not MDD |
| NCT06295263 | non_match |  | Parkinson's disease AI diagnosis, not MDD |
| NCT07157735 | non_match |  | Parkinson's disease Phase 2 drug trial, not MDD |
| NCT05843084 | non_match |  | Parkinson's disease DBS/MRI, not MDD |
| NCT06777134 | non_match |  | Multiple sclerosis pelvic floor, not MDD |
| NCT07353216 | non_match |  | Relapsing multiple sclerosis, not MDD |
| NCT06394310 | non_match |  | Multiple sclerosis spasticity, not MDD |
| NCT06920524 | non_match |  | Spasticity/botulinum toxin, not MDD |
| NCT04721717 | non_match |  | Paralysis/spinal cord injury, not MDD |
| NCT04047628 | non_match |  | Relapsing multiple sclerosis HSCT trial, not MDD |
| NCT05849467 | non_match |  | Multiple sclerosis/PML imaging, not MDD |
| NCT04634994 | non_match |  | Progressive MS synaptic density, not MDD |
| NCT07137624 | non_match |  | Multiple sclerosis gait, not MDD |
| NCT07492667 | non_match |  | Multiple sclerosis diagnostic criteria, not MDD |
| NCT07461987 | non_match |  | Multiple sclerosis exercise, not MDD |
| NCT07355387 | non_match |  | Multiple sclerosis balance intervention, not MDD |
| NCT02989298 | non_match |  | ESRD peritoneal dialysis registry, not MDD |
| NCT04741646 | non_match |  | Pediatric CKD phosphate binder, not MDD |
| NCT01531257 | non_match |  | Kidney transplant monitoring, not MDD |
| NCT04654000 | non_match |  | Calciphylaxis hemodialysis, not MDD |
| NCT05465044 | non_match |  | ESRD hemodialysis veterans trial, not MDD |
| NCT07134595 | non_match |  | Pediatric peritoneal dialysis, not MDD |
| NCT07206524 | non_match |  | Hemodialysis thromboinflammation, not MDD |
| NCT07241390 | non_match |  | Cardiovascular/CKD orforglipron trial, not MDD |
| NCT05753020 | non_match |  | Advanced CKD aged 75+, not MDD |
| NCT03836482 | non_match |  | Acute-on-chronic heart failure, not MDD |
| NCT06572215 | non_match |  | Sickle cell nephropathy/CKD, not MDD |
| NCT06677437 | non_match |  | Kidney transplant preparation, not MDD |
| NCT05858437 | non_match |  | Pediatric CKD stage 5D, not MDD |
| NCT06360380 | non_match |  | Heart failure fluid overload, not MDD |
| NCT06400927 | non_match |  | Heart failure management, not MDD |
| NCT05146336 | non_match |  | Septic shock critical care registry, not MDD |
| NCT05636176 | non_match |  | Heart failure morbidity/mortality trial, not MDD |
| NCT04237701 | non_match |  | Heart failure registry, unrelated to major depressive disorder. |
| NCT05486000 | non_match |  | Left heart failure treatment trial, not MDD. |
| NCT07318103 | non_match |  | Heart failure fluid retention trial, not MDD. |
| NCT07385417 | non_match |  | Atrial fibrillation/HFpEF trial, not MDD. |
| NCT06937827 | non_match |  | HFpEF readmission trial, not MDD. |
| NCT04441203 | non_match |  | Chronic heart failure self-management trial, not MDD. |
| NCT07489105 | non_match |  | Heart failure yoga trial, age ≥55 required; patient is 42. |
| NCT05582044 | non_match |  | HFpEF exercise trial, not MDD. |
| NCT06023589 | non_match |  | Pediatric asthma trial, not MDD. |
| NCT06621056 | non_match |  | Asthma exacerbations cohort, not MDD. |
| NCT07320066 | non_match |  | Asthma rehabilitation trial, not MDD. |
| NCT07508280 | non_match |  | Asthma exercise trial; also excludes mental disease. |
| NCT05114096 | non_match |  | Preterm birth trial; patient is not pregnant. |
| NCT05632588 | non_match |  | Pediatric near-fatal asthma, not MDD. |
| NCT04763447 | non_match |  | Severe allergic asthma omalizumab trial, not MDD. |
| NCT07129616 | non_match |  | Pediatric asthma remote monitoring, not MDD. |
| NCT05999032 | non_match |  | Pediatric asthma program, not MDD. |
| NCT03505216 | non_match |  | Pediatric airway cohort, not MDD. |
| NCT06837922 | non_match |  | Asthma monoclonal antibody trial, not MDD. |
| NCT06902766 | non_match |  | Pediatric asthma digital management, not MDD. |
| NCT06236880 | match | ✓ | MDD Phase 2 trial; age 18-65, female eligible, no clear exclusions. |
| NCT05973851 | match | ✓ | MDD pharmacological treatment trial; age 18-65, patient fits. |
| NCT07115628 | match | ✓ | MDD treatment trial; age 18-70, no clear exclusions for patient. |
| NCT07041073 | match | ✓ | MDD with comorbid anxiety; matches patient's condition exactly. |
| NCT06793397 | match | ✓ | MDD Phase 3 trial; age 18-85, patient qualifies. |
| NCT06045897 | non_match |  | At-risk psychosis states trial, age 15-30; patient is 42. |
| NCT06443216 | match | ✓ | MDD slow-wave sleep trial; age 30-60, patient is 42, fits. |
| NCT07528014 | ambiguous |  | Depressed mood with specific treatments (esketamine/TMS/SAINT); patient's treatments differ. |
| NCT06780917 | non_match |  | MDD/MCI trial requires age ≥60; patient is 42. |
| NCT05480150 | match | ✓ | MDD/BD longitudinal study; age 16-65, patient fits. |
| NCT07050355 | non_match |  | Post-stroke depression trial; patient has no stroke history. |
| NCT06072898 | match | ✓ | MDD psilocybin neuroimaging trial; age 18-64, patient qualifies. |
