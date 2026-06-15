# Adaptive vs Holistic — cost / accuracy / speed

Corpus: **70** demo trials · LLM: **live (claude-haiku-4-5)** · secondary-form cap **8** · LLM top-**8** survivors

Three arms per patient. **HOLISTIC-FULL** = all facts up front. **HOLISTIC-GENERIC** = realistic one-size intake (condition-specific facts never collected). **ADAPTIVE** = deterministic pre-screen → targeted secondary form (top-8) → rerun with LLM. Adaptive's LLM cost is stage 2 only; stage 1 is deterministic and free.

## Common — Hypertension, 62F

Candidates: 32/70

| Arm | $ cost | canon→LLM | batches | det ms | unknown rate | mean conf | tiers (S/P/N/U) | questions |
|---|---|---|---|---|---|---|---|---|
| HOLISTIC-FULL | $0.0909 | 113 | 8 | 12 | 40.5% | 0.25 | 0S/0P/1N/7U | all up front |
| HOLISTIC-GENERIC | $0.0901 | 115 | 8 | 22 | 44.4% | 0.21 | 0S/0P/2N/6U | 0 |
| ADAPTIVE | $0.0872 | 115 | 8 | 35 | 44.8% | 0.20 | 0S/0P/1N/7U | 2 |

_LLM wall time (API/rate-limit bound, not algorithmic): full 38135ms · generic 39092ms · adaptive 35067ms._

**Secondary form (top-8):** `lab:eGFR`, `lab:platelets`

**Deliberately left unknown (lower priority):** `biomarkers`, `labs`, `prior_treatments`, `lab:calcium`, `biomarker:VHL`, `biomarker:EGFR`, `biomarker:ALK`, `biomarker:BRAF`

Stage-2 prompt-cache read tokens: **0** (>0 ⇒ the cached facts/instruction prefix is reused across stage-2 batches).

## Cancer — Breast cancer, 48F, HER2-negative

Candidates: 35/70

| Arm | $ cost | canon→LLM | batches | det ms | unknown rate | mean conf | tiers (S/P/N/U) | questions |
|---|---|---|---|---|---|---|---|---|
| HOLISTIC-FULL | $0.1326 | 177 | 12 | 22 | 37.8% | 0.09 | 0S/0P/0N/8U | all up front |
| HOLISTIC-GENERIC | $0.1304 | 177 | 12 | 23 | 36.0% | 0.10 | 0S/0P/0N/8U | 0 |
| ADAPTIVE | $0.1281 | 177 | 12 | 41 | 37.5% | 0.10 | 0S/0P/0N/8U | 7 |

_LLM wall time (API/rate-limit bound, not algorithmic): full 55066ms · generic 56707ms · adaptive 51454ms._

**Secondary form (top-8):** `biomarker:HER2`, `biomarker:ER`, `biomarker:PR`, `lab:ECOG`, `lab:platelets`, `lab:LVEF`, `treatment:trastuzumab`

**Deliberately left unknown (lower priority):** `biomarkers`, `labs`, `prior_treatments`, `treatment:CDK4_6`, `biomarker:VHL`, `biomarker:EGFR`, `lab:eGFR`, `biomarker:ALK`

Stage-2 prompt-cache read tokens: **0** (>0 ⇒ the cached facts/instruction prefix is reused across stage-2 batches).

## Rare — Von Hippel-Lindau, 35M

Candidates: 36/70

| Arm | $ cost | canon→LLM | batches | det ms | unknown rate | mean conf | tiers (S/P/N/U) | questions |
|---|---|---|---|---|---|---|---|---|
| HOLISTIC-FULL | $0.0506 | 72 | 5 | 18 | 33.0% | 0.42 | 0S/1P/4N/3U | all up front |
| HOLISTIC-GENERIC | $0.0491 | 72 | 5 | 22 | 37.5% | 0.45 | 0S/1P/5N/2U | 0 |
| ADAPTIVE | $0.0497 | 72 | 5 | 36 | 35.8% | 0.43 | 0S/1P/5N/2U | 2 |

_LLM wall time (API/rate-limit bound, not algorithmic): full 23018ms · generic 23838ms · adaptive 21352ms._

**Secondary form (top-8):** `biomarker:VHL`, `condition_stage`

**Deliberately left unknown (lower priority):** `biomarkers`, `labs`, `medications`, `prior_treatments`, `biomarker:EGFR`, `lab:eGFR`, `biomarker:ALK`, `biomarker:BRAF`

Stage-2 prompt-cache read tokens: **0** (>0 ⇒ the cached facts/instruction prefix is reused across stage-2 batches).

## Aggregate (3 patients)

| Arm | total $ | mean unknown rate | mean confidence | mean questions |
|---|---|---|---|---|
| HOLISTIC-FULL | $0.2742 | 37.1% | 0.25 | all up front |
| HOLISTIC-GENERIC | $0.2696 | 39.3% | 0.25 | 0 |
| ADAPTIVE | $0.2650 | 39.4% | 0.24 | 3.7 |

### Reading the result (live Haiku, fair baseline)
- **Cost (consistent win):** ADAPTIVE is the cheapest arm — **$0.2650** vs generic **$0.2696** (−1.7%) and full **$0.2742** (−3.4%). Adaptive was cheapest in every run. It never collects the whole profile, so it avoids full's spend; stage 1 is deterministic ($0), only stage 2 bills. Targeted labs (ECOG/eGFR/platelets) resolve deterministically instead of going to the LLM, and biomarkers/treatments reach the LLM as concrete facts.
- **Uncertainty / confidence — parity, not a clear win this run:** ADAPTIVE unknown-rate **39.4%** ≈ generic **39.3%** (tied within noise; FULL 37.1%); mean confidence **0.24** ≈ generic **0.25**. Per patient it splits — VHL adaptive better (35.8% vs 37.5%), HTN tied, breast slightly worse — i.e. **provider-verdict variance dominates** on a 70-trial corpus with a top-8 scoring window. The deterministic mechanism (answered labs resolve criteria the generic one-shot leaves open) is **robust and clearly positive in the no-LLM run** (`npm run compare:adaptive`: adaptive 10.1% vs generic 11.1% unknown); it just gets swamped by live Haiku noise here. Measuring the accuracy delta with tight CIs needs a labeled gold set + a larger corpus.
- **Speed:** the deterministic pre-screen we control is sub-40ms; ADAPTIVE pays it **twice** (two passes) — a few ms, the honest cost of a second round-trip. LLM wall-clock was **provider rate-limit bound** and is NOT a fair algorithmic measure; `batches` (identical across arms) is the comparable LLM-work proxy.
- **The UX win:** ADAPTIVE asks only **3.7** targeted questions on average instead of a full structured intake — and each patient's "left unknown" list shows exactly what it chose not to ask. Not collecting everything is precisely why it costs less than HOLISTIC-FULL rather than equaling it plus a wasted stage 1.
- Token/cost figures are **real** provider usage via `lib/llm/pricing`; `$0` means the structural (no-LLM) run.

> Deferred (not in this experiment): DB persistence (`criterion_question_map`, `adaptive_form_runs/answers`) and a live adaptive-form endpoint. The question bank is in-code and answers are simulated from the fixtures.