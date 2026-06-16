# Gold-set review (v0 — machine-proposed)

Judge: `claude-sonnet-4-6` · 210 labels across 3 profiles × 70 trials · est. seed cost $0.2347

These labels were proposed by an LLM judge to activate the validation metrics. **Review and correct** — flip wrong labels directly in `evals/fixtures/layered-validation.json` (`label` + `gold_match`) and change that row's `source` to `human-reviewed`. Only `gold_match:true` counts toward recall/precision; only `non_match` permits a hard exclusion.

## p_htn — Common — Hypertension, 62F

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT04546126 | non_match |  | Radiotracer imaging in normal subjects; not hypertension trial |
| NCT05963126 | match | ✓ | Resistant and non-resistant hypertension study; patient fits |
| NCT04033614 | non_match |  | Abdominal compartment syndrome; unrelated to hypertension |
| NCT06152614 | match | ✓ | HTN with systolic BP ≥140; cognitive decline prevention; patient fits age/BP |
| NCT05286814 | non_match |  | Metastatic colorectal/cancer trial; unrelated to hypertension |
| NCT06518915 | match | ✓ | Resistant hypertension device trial; patient fits condition and BP criteria |
| NCT07465549 | match | ✓ | Uncontrolled hypertension management trial; patient fits |
| NCT06952348 | non_match |  | Requires overweight/obesity (BMI 27-40); patient BMI unknown but metabolic disease focus |
| NCT07228221 | non_match |  | Open angle glaucoma; unrelated to hypertension |
| NCT04675216 | non_match |  | Intracranial pressure/posterior fossa pathology; unrelated |
| NCT06475781 | non_match |  | Group 3 pulmonary hypertension/ILD; different disease |
| NCT06871293 | non_match |  | Long COVID-19 rehabilitation; patient has no COVID history stated |
| NCT07586826 | non_match |  | Chemotherapy-induced thrombocytopenia in cancer patients; unrelated |
| NCT04362826 | non_match |  | Breast cancer probiotic study; unrelated to hypertension |
| NCT05900206 | non_match |  | HER2-positive breast cancer; unrelated to hypertension |
| NCT05076760 | non_match |  | Advanced solid tumors oncology trial; unrelated |
| NCT05322460 | non_match |  | Breast cancer survivors QOL; unrelated to hypertension |
| NCT06693024 | non_match |  | HER2-positive breast cancer adjuvant therapy; unrelated |
| NCT07233499 | non_match |  | HER2-positive breast cancer cardiotoxicity; unrelated |
| NCT06993714 | non_match |  | Breast cancer reconstruction; unrelated to hypertension |
| NCT07009093 | non_match |  | Young women breast cancer app; unrelated |
| NCT06643585 | non_match |  | Breast cancer adjuvant trial; unrelated to hypertension |
| NCT05032768 | non_match |  | Radiation dermatitis in breast cancer; unrelated |
| NCT06895291 | non_match |  | Lymphoma whole body MRI; unrelated to hypertension |
| NCT00001238 | non_match |  | Von Hippel-Lindau/renal cancer; unrelated to hypertension |
| NCT07171905 | non_match |  | VHL disease CAIX imaging; unrelated to hypertension |
| NCT05424016 | non_match |  | VHL CNS hemangioblastoma propranolol trial; unrelated |
| NCT07405164 | non_match |  | VHL/solid tumor belzutifan extension; unrelated |
| NCT05955014 | non_match |  | Von Hippel-Lindau disease registry; unrelated |
| NCT03050268 | non_match |  | Childhood cancer predisposition genetics; unrelated |
| NCT07167329 | non_match |  | VHL syndrome belzutifan study; unrelated to hypertension |
| NCT04924075 | non_match |  | Pheochromocytoma/VHL tumors; unrelated to essential HTN |
| NCT06553339 | non_match |  | VHL/renal cell carcinoma; unrelated to hypertension |
| NCT06573723 | non_match |  | Rare diseases registry; not hypertension-focused |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumors; unrelated to hypertension |
| NCT01496625 | non_match |  | Retinal diseases biorepository; unrelated |
| NCT07557225 | non_match |  | CAIX PET imaging for tumors; unrelated to hypertension |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumors; unrelated |
| NCT06523582 | non_match |  | Neuroendocrine neoplasms genetics; unrelated to hypertension |
| NCT06194669 | non_match |  | VHL renal cell carcinoma mechanisms; unrelated |
| NCT03749980 | non_match |  | Von Hippel-Lindau natural history; unrelated to hypertension |
| NCT06801834 | non_match |  | Extensive stage small cell lung cancer; unrelated |
| NCT06945484 | non_match |  | NSCLC exercise intervention; unrelated to hypertension |
| NCT06627738 | non_match |  | Non-small cell lung cancer radiotherapy; unrelated |
| NCT05557552 | non_match |  | Stage III NSCLC chemo-immunotherapy; unrelated |
| NCT06196008 | non_match |  | Lung cancer perioperative exercise; unrelated |
| NCT06221800 | non_match |  | Metastatic NSCLC gut microbiome; unrelated |
| NCT06846411 | non_match |  | Type 2 diabetes treatment; patient HbA1c 5.6% not diabetic |
| NCT07140848 | non_match |  | Prediabetes DPP intervention; patient HbA1c 5.6% borderline but trial is diabetes-focused |
| NCT06647550 | non_match |  | Type 2 diabetes mellitus drug trial; unrelated |
| NCT06319716 | non_match |  | Type 2 diabetes Chinese American; unrelated to hypertension |
| NCT07223333 | non_match |  | Healthy volunteers T2D drug PK; not hypertension |
| NCT05142189 | non_match |  | NSCLC immunotherapy phase 1; unrelated to hypertension |
| NCT06574035 | non_match |  | Type 2 diabetes males only study; unrelated |
| NCT06562907 | non_match |  | Healthy volunteers weight management PK; unrelated |
| NCT06893055 | non_match |  | Parkinson's disease exercise; unrelated to hypertension |
| NCT06074614 | non_match |  | Parkinson's disease breathing; unrelated |
| NCT07151378 | non_match |  | Parkinson's disease levodopa therapy; unrelated |
| NCT07606547 | non_match |  | Parkinson's disease dysphagia; unrelated to hypertension |
| NCT07359716 | non_match |  | Parkinson's disease VR therapy; unrelated |
| NCT06092125 | non_match |  | Neurological disorders PET/MR; unrelated to hypertension |
| NCT04165798 | non_match |  | Stage IV NSCLC umbrella study; unrelated to hypertension |
| NCT00595491 | non_match |  | Allergic asthma allergen challenge; unrelated |
| NCT07328035 | non_match |  | Severe asthma remission study; unrelated to hypertension |
| NCT07453615 | non_match |  | Children skin prick testing anxiety; unrelated |
| NCT06785272 | non_match |  | Pediatric acute asthma magnesium trial; unrelated |
| NCT04898283 | non_match |  | Allergic rhinitis immunotherapy; unrelated to hypertension |
| NCT05572177 | non_match |  | Asthma adolescent mHealth; unrelated to hypertension |
| NCT04331353 | non_match |  | Childhood asthma allergen reduction; unrelated |
| NCT07620691 | non_match |  | Asthma/cardiorespiratory golfers wildfire; unrelated to hypertension |

## p_breast — Cancer — Breast cancer, 48F, HER2-negative

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT04546126 | non_match |  | Healthy volunteer radiotracer study, unrelated to breast cancer |
| NCT05963126 | non_match |  | Hypertension/renal function study, unrelated to breast cancer |
| NCT04033614 | non_match |  | Abdominal compartment syndrome study, unrelated to breast cancer |
| NCT06152614 | non_match |  | Cognitive decline/hypertension prevention, unrelated to breast cancer |
| NCT05286814 | non_match |  | Colorectal/cholangiocarcinoma/adrenocortical cancer, not breast cancer |
| NCT06518915 | non_match |  | Resistant hypertension device trial, unrelated to breast cancer |
| NCT07465549 | non_match |  | Hypertension management study, unrelated to breast cancer |
| NCT06952348 | non_match |  | Cardiometabolic risk/hypertension exercise, unrelated to breast cancer |
| NCT07228221 | non_match |  | Glaucoma treatment study, unrelated to breast cancer |
| NCT04675216 | non_match |  | Intracranial pressure study, unrelated to breast cancer |
| NCT06475781 | non_match |  | Pulmonary hypertension study, unrelated to breast cancer |
| NCT06871293 | non_match |  | Long COVID rehabilitation study, unrelated to breast cancer |
| NCT07586826 | match | ✓ | Targets breast cancer patients with chemotherapy-induced thrombocytopenia |
| NCT04362826 | match | ✓ | Breast cancer probiotic trial; female, age 48 within 18-65 range |
| NCT05900206 | non_match |  | Requires HER2-positive breast cancer; patient is HER2-negative |
| NCT05076760 | non_match |  | Requires TNBC or specific tumor types; patient is ER/PR-positive HER2-negative |
| NCT05322460 | non_match |  | Requires completion of active treatment >5 years prior; patient is active |
| NCT06693024 | non_match |  | Requires HER2-positive breast cancer; patient is HER2-negative |
| NCT07233499 | non_match |  | Requires HER2-positive breast cancer; patient is HER2-negative |
| NCT06993714 | match | ✓ | Breast cancer reconstruction trial; female patient with breast cancer |
| NCT07009093 | non_match |  | Age limit ≤45; patient is 48 years old |
| NCT06643585 | match | ✓ | Breast cancer phase 3 trial; patient age 48 within 18-75 range |
| NCT05032768 | match | ✓ | Breast cancer radiation dermatitis study; female breast cancer patient |
| NCT06895291 | non_match |  | Lymphoma/oncology imaging study, not breast cancer focused |
| NCT00001238 | non_match |  | VHL/renal/urologic malignancy study, unrelated to breast cancer |
| NCT07171905 | non_match |  | Von Hippel-Lindau disease study, unrelated to breast cancer |
| NCT05424016 | non_match |  | VHL hemangioblastoma study, unrelated to breast cancer |
| NCT07405164 | non_match |  | VHL/belzutifan extension study, unrelated to breast cancer |
| NCT05955014 | non_match |  | VHL disease natural history study, unrelated to breast cancer |
| NCT03050268 | non_match |  | Childhood cancer predisposition/leukemia study, unrelated to breast cancer |
| NCT07167329 | non_match |  | VHL syndrome belzutifan study, unrelated to breast cancer |
| NCT04924075 | non_match |  | Pheochromocytoma/VHL/pNET study, unrelated to breast cancer |
| NCT06553339 | non_match |  | VHL/clear cell RCC study, unrelated to breast cancer |
| NCT06573723 | non_match |  | Rare diseases registry, not breast cancer |
| NCT02420067 | non_match |  | VHL endolymphatic sac tumor study, unrelated to breast cancer |
| NCT01496625 | non_match |  | Retinal disease biorepository, unrelated to breast cancer |
| NCT07557225 | non_match |  | CAIX PET imaging for RCC/VHL tumors, unrelated to breast cancer |
| NCT04074135 | non_match |  | VHL pancreatic neuroendocrine tumor study, unrelated to breast cancer |
| NCT06523582 | non_match |  | Neuroendocrine neoplasm genetic study, unrelated to breast cancer |
| NCT06194669 | non_match |  | VHL/renal cell carcinoma somatic mutation study, unrelated to breast cancer |
| NCT03749980 | non_match |  | VHL disease natural history study, unrelated to breast cancer |
| NCT06801834 | non_match |  | Small cell lung cancer study, unrelated to breast cancer |
| NCT06945484 | non_match |  | NSCLC exercise intervention study, unrelated to breast cancer |
| NCT06627738 | non_match |  | Stage III NSCLC radiochemotherapy study, unrelated to breast cancer |
| NCT05557552 | non_match |  | Stage III NSCLC chemo-immunotherapy study, unrelated to breast cancer |
| NCT06196008 | non_match |  | Lung cancer perioperative exercise study, unrelated to breast cancer |
| NCT06221800 | non_match |  | Metastatic NSCLC microbiome study, unrelated to breast cancer |
| NCT06846411 | non_match |  | Type 2 diabetes glucose management study, unrelated to breast cancer |
| NCT07140848 | non_match |  | Prediabetes prevention study, unrelated to breast cancer |
| NCT06647550 | non_match |  | Type 2 diabetes drug study, unrelated to breast cancer |
| NCT06319716 | non_match |  | Type 2 diabetes management study, unrelated to breast cancer |
| NCT07223333 | non_match |  | Type 2 diabetes healthy volunteer study, unrelated to breast cancer |
| NCT05142189 | non_match |  | NSCLC immunotherapy study, unrelated to breast cancer |
| NCT06574035 | non_match |  | Type 2 diabetes male-only study; patient is female with breast cancer |
| NCT06562907 | non_match |  | Weight management/GLP-1 pharmacokinetics study, unrelated to breast cancer |
| NCT06893055 | non_match |  | Parkinson's disease exercise study, unrelated to breast cancer |
| NCT06074614 | non_match |  | Parkinson's disease breathing study, unrelated to breast cancer |
| NCT07151378 | non_match |  | Parkinson's disease levodopa therapy, unrelated to breast cancer |
| NCT07606547 | non_match |  | Parkinson's disease swallowing study, unrelated to breast cancer |
| NCT07359716 | non_match |  | Parkinson's disease physical therapy, unrelated to breast cancer |
| NCT06092125 | non_match |  | Neurological disorders PET/MR imaging, unrelated to breast cancer |
| NCT04165798 | non_match |  | Stage IV NSCLC pembrolizumab study, unrelated to breast cancer |
| NCT00595491 | non_match |  | Allergic asthma allergen challenge study, unrelated to breast cancer |
| NCT07328035 | non_match |  | Severe asthma remission study, unrelated to breast cancer |
| NCT07453615 | non_match |  | Pediatric skin prick test anxiety study, unrelated to breast cancer |
| NCT06785272 | non_match |  | Pediatric acute asthma magnesium trial, unrelated to breast cancer |
| NCT04898283 | non_match |  | Allergic rhinitis immunotherapy study, unrelated to breast cancer |
| NCT05572177 | non_match |  | Adolescent asthma mHealth study, unrelated to breast cancer |
| NCT04331353 | non_match |  | Pediatric asthma allergen reduction study, unrelated to breast cancer |
| NCT07620691 | non_match |  | Asthma/wildfire cardiorespiratory study, unrelated to breast cancer |

## p_vhl — Rare — Von Hippel-Lindau, 35M

| nct_id | label | gold | rationale |
|---|---|---|---|
| NCT04546126 | non_match |  | Normal volunteers study for adrenal imaging; patient has active disease |
| NCT05963126 | non_match |  | Hypertension study; unrelated to VHL disease |
| NCT04033614 | non_match |  | Abdominal compartment syndrome; unrelated to VHL |
| NCT06152614 | non_match |  | Cognitive decline/HTN in Black adults; unrelated to VHL |
| NCT05286814 | non_match |  | Colorectal/cholangiocarcinoma/adrenocortical cancer; not VHL-related |
| NCT06518915 | non_match |  | Resistant hypertension device trial; unrelated to VHL |
| NCT07465549 | non_match |  | Hypertension management; unrelated to VHL |
| NCT06952348 | non_match |  | Cardiometabolic risk/hypertension study; unrelated to VHL |
| NCT07228221 | non_match |  | Glaucoma trial; unrelated to VHL disease |
| NCT04675216 | non_match |  | Posterior fossa ICP in trauma/ischemia; not VHL hemangioblastoma study |
| NCT06475781 | non_match |  | Pulmonary hypertension-ILD; unrelated to VHL |
| NCT06871293 | non_match |  | Long COVID rehabilitation; unrelated to VHL |
| NCT07586826 | non_match |  | Chemotherapy-induced thrombocytopenia in gynecologic/breast/lung cancers |
| NCT04362826 | non_match |  | Breast cancer probiotic study; wrong disease and sex |
| NCT05900206 | non_match |  | HER2-positive breast cancer; unrelated to VHL |
| NCT05076760 | non_match |  | Solid tumor oncolytic virus; does not target VHL-associated tumors |
| NCT05322460 | non_match |  | Breast cancer survivors QoL; wrong disease and sex |
| NCT06693024 | non_match |  | HER2-positive breast cancer adjuvant therapy; unrelated to VHL |
| NCT07233499 | non_match |  | HER2-positive breast cancer cardiotoxicity; wrong disease |
| NCT06993714 | non_match |  | Breast cancer reconstruction; wrong disease and sex |
| NCT07009093 | non_match |  | Breast cancer mobile app; wrong disease and sex |
| NCT06643585 | non_match |  | HER2-positive early breast cancer; unrelated to VHL |
| NCT05032768 | non_match |  | Radiation dermatitis in breast cancer; unrelated to VHL |
| NCT06895291 | ambiguous |  | Whole body MRI in oncology; could include VHL tumors but primarily lymphoma |
| NCT00001238 | match | ✓ | VHL disease natural history study; directly targets patient's condition |
| NCT07171905 | match | ✓ | CAIX diagnostic study in VHL disease; directly relevant |
| NCT05424016 | match | ✓ | Propranolol for CNS hemangioblastomas in VHL; patient has CNS hemangioblastoma |
| NCT07405164 | match | ✓ | Belzutifan extension study for VHL-related neoplasms; directly relevant |
| NCT05955014 | match | ✓ | VHL disease natural history data collection; patient qualifies |
| NCT03050268 | ambiguous |  | Cancer predisposition genetics study; may include VHL but focused on childhood |
| NCT07167329 | match | ✓ | Belzutifan real-world study in VHL; patient age 35 meets ≥14 criteria |
| NCT04924075 | match | ✓ | Belzutifan for pheochromocytoma/VHL; patient has pheo and VHL |
| NCT06553339 | match | ✓ | HIF-2α inhibitor for VHL-associated tumors/ccRCC; patient matches |
| NCT06573723 | match | ✓ | Rare disease registry including VHL; patient qualifies |
| NCT02420067 | match | ✓ | Endolymphatic sac tumor screening in VHL patients; directly relevant |
| NCT01496625 | non_match |  | Retinal disease biorepository; not VHL-specific |
| NCT07557225 | match | ✓ | CAIX PET imaging for ccRCC/VHL tumors; patient has VHL with RCC |
| NCT04074135 | match | ✓ | VHL pancreatic neuroendocrine tumor study; patient has VHL disease |
| NCT06523582 | match | ✓ | Genetic study of NETs including pheochromocytoma; patient has pheo and VHL |
| NCT06194669 | match | ✓ | VHL disease kidney tumor study; patient has VHL with RCC |
| NCT03749980 | match | ✓ | VHL natural history study; all VHL patients eligible |
| NCT06801834 | non_match |  | Small cell lung cancer; unrelated to VHL |
| NCT06945484 | non_match |  | Stage II-III NSCLC exercise study; wrong disease |
| NCT06627738 | non_match |  | Locally advanced NSCLC radiotherapy; unrelated to VHL |
| NCT05557552 | non_match |  | Stage III NSCLC chemo-immunotherapy; unrelated to VHL |
| NCT06196008 | non_match |  | Older adults with lung cancer; unrelated to VHL |
| NCT06221800 | non_match |  | Metastatic NSCLC microbiome study; unrelated to VHL |
| NCT06846411 | non_match |  | Type 2 diabetes medication trial; unrelated to VHL |
| NCT07140848 | non_match |  | Prediabetes prevention; unrelated to VHL |
| NCT06647550 | non_match |  | Type 2 diabetes drug trial; unrelated to VHL |
| NCT06319716 | non_match |  | Type 2 diabetes management in Chinese Americans; unrelated to VHL |
| NCT07223333 | non_match |  | Healthy volunteers type 2 diabetes drug; patient has VHL |
| NCT05142189 | non_match |  | NSCLC immunotherapy trial; unrelated to VHL |
| NCT06574035 | non_match |  | Type 2 diabetes in Black males; unrelated to VHL |
| NCT06562907 | non_match |  | Healthy volunteers weight management pharmacokinetics; not VHL |
| NCT06893055 | non_match |  | Parkinson's disease exercise trial; unrelated to VHL |
| NCT06074614 | non_match |  | Parkinson's disease breathing study; unrelated to VHL |
| NCT07151378 | non_match |  | Parkinson's disease levodopa therapy; unrelated to VHL |
| NCT07606547 | non_match |  | Parkinson's disease swallowing therapy; unrelated to VHL |
| NCT07359716 | non_match |  | Parkinson's disease physical therapy; unrelated to VHL |
| NCT06092125 | non_match |  | Neurological disorders PET/MR imaging; not VHL-specific |
| NCT04165798 | non_match |  | Stage IV NSCLC pembrolizumab umbrella study; unrelated to VHL |
| NCT00595491 | non_match |  | Allergic asthma allergen challenge; unrelated to VHL |
| NCT07328035 | non_match |  | Severe asthma remission study; unrelated to VHL |
| NCT07453615 | non_match |  | Pediatric skin prick testing anxiety; wrong disease and age |
| NCT06785272 | non_match |  | Acute asthma in children; wrong disease and age |
| NCT04898283 | non_match |  | Allergic rhinitis immunotherapy; unrelated to VHL |
| NCT05572177 | non_match |  | Adolescent asthma mHealth; wrong disease and age |
| NCT04331353 | non_match |  | Childhood asthma allergen reduction; wrong disease and age |
| NCT07620691 | non_match |  | Cardiorespiratory health of golfers; unrelated to VHL |
