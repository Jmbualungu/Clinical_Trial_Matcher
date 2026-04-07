# Domain Glossary — ClinicalMatchMate

## Trial concepts

**AACT** — Aggregate Analysis of ClinicalTrials.gov. A relational PostgreSQL database maintained by Duke that provides a cleaned, structured version of all ClinicalTrials.gov data. Primary data source for ClinicalMatchMate.

**NCT ID** — ClinicalTrials.gov identifier (e.g., NCT00000000). Unique key for every trial.

**Eligibility criteria** — The inclusion and exclusion conditions that determine whether a person may participate in a trial. Stored as free-form text in AACT (`eligibilities` table).

**Inclusion criteria** — Conditions a participant MUST meet to be eligible.

**Exclusion criteria** — Conditions that disqualify a participant even if inclusion criteria are met.

**Hard exclusion** — An exclusion criterion that definitively disqualifies. No exceptions.

**Soft preference** — A criterion that is preferred but may not be strictly enforced (e.g., "preferred no prior treatment").

**Cohort** — A subgroup within a trial with its own eligibility rules (e.g., Arm A vs Arm B).

**Phase** — Trial development stage: Phase 1 (safety), Phase 2 (efficacy), Phase 3 (large-scale), Phase 4 (post-market).

**Sponsor** — Organization responsible for initiating and managing the trial (industry, academic, NIH, etc.).

**Recruiting status** — Whether the trial is actively enrolling participants. Key values: RECRUITING, NOT_YET_RECRUITING, COMPLETED, TERMINATED.

## Matching concepts

**CTML** — Clinical Trial Markup Language (inspired). A structured JSON representation of eligibility criteria with nested boolean logic, cohort hierarchy, and criterion types.

**Retrieval score** — Score from Stage 1 SQL narrowing. Reflects how well a trial matches demographic and condition filters.

**Reasoning score** — Score from Stage 2 LLM criterion evaluation. Reflects depth of eligibility match after parsing structured criteria.

**Final rank** — Combined rank used for result ordering. Computed from retrieval + reasoning scores.

**Explanation payload** — Structured JSON containing per-criterion results (met/not_met/unknown), explanations, and a plain-language summary.

**Freshness verification** — Process of checking AACT data against ClinicalTrials.gov API v2 to confirm trial status has not changed since last import.

## Ontology concepts

**ICD-10** — International Classification of Diseases, 10th edition. Standard coding for diagnoses.

**MeSH** — Medical Subject Headings. NLM-maintained controlled vocabulary used extensively in ClinicalTrials.gov condition tagging.

**Lay language** — Plain-language term entered by a patient (e.g., "type 2 diabetes" vs "Diabetes Mellitus, Type 2" in MeSH).

**Ontology bridge** — The component that maps lay language → ICD-10 / MeSH → AACT condition strings for retrieval.

## User types

**Patient** — End user searching for trials for themselves. Uses the patient intake flow. Receives plain-language results.

**Clinician** — Healthcare provider searching on behalf of a patient or for research purposes. Uses clinician mode. Receives full structured output including scores and criterion tables.

**Coordinator** — Trial site staff. Warm-transfer target from match results.
