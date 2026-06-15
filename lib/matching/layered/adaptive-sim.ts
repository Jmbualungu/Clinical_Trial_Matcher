/**
 * Adaptive-experiment simulation helpers — deterministic transforms that derive
 * the three comparison profiles from one full patient profile, plus a simulator
 * for the patient answering a generated secondary form. Pure + DB-free so the
 * comparison harness and the unit tests share one source of truth.
 */

import type { PatientFacts } from "./types";
import { drugsMatchingClass } from "./adaptive";
import type { SecondaryQuestion } from "./question-bank";

export function clonePatientFacts(f: PatientFacts): PatientFacts {
  return {
    ...f,
    conditions: [...f.conditions],
    comorbidities: [...f.comorbidities],
    biomarkers: { ...f.biomarkers },
    prior_treatments: [...f.prior_treatments],
    medications: [...f.medications],
    labs: { ...f.labs },
    preferences: { ...f.preferences },
  };
}

/**
 * Short initial intake: the general facts any intake captures up front —
 * demographics, condition, stage, known comorbidities, current medications — but
 * NOT the specialist facts (biomarkers, ECOG/labs, specific prior regimens) that
 * a generic form doesn't know to ask. This is the SAME general floor as
 * HOLISTIC-GENERIC (minus its free-text blob), so the only difference the
 * experiment measures is the targeted secondary form. The secondary form then
 * adds the specialist facts on top → adaptive's facts are a superset of generic's.
 */
export function minimalProfile(full: PatientFacts): PatientFacts {
  return { ...clonePatientFacts(full), biomarkers: {}, prior_treatments: [], labs: {} };
}

/**
 * Realistic one-size intake: keeps demographics/condition/stage/general
 * comorbidities + a free-text notes blob, but DROPS the structured condition-
 * specific facts a generic form never collects (biomarkers, ECOG/labs, specific
 * regimens). Those criteria then reach the LLM as unknown.
 */
export function toGenericProfile(full: PatientFacts): PatientFacts {
  const notes: string[] = [];
  const bm = Object.entries(full.biomarkers);
  if (bm.length) notes.push("biomarkers " + bm.map(([k, v]) => `${k} ${v}`).join(", "));
  const labs = Object.entries(full.labs);
  if (labs.length) notes.push("recent labs/vitals " + labs.map(([k, v]) => `${k} ${v}`).join(", "));
  if (full.prior_treatments.length) notes.push("prior treatments " + full.prior_treatments.join(", "));
  const blob = notes.length ? `Patient free-text notes — ${notes.join("; ")}.` : "";
  const g = clonePatientFacts(full);
  g.biomarkers = {};
  g.labs = {};
  g.prior_treatments = [];
  if (blob) g.comorbidities = [...g.comorbidities, blob];
  return g;
}

/**
 * Simulate the patient answering ONLY the top-K secondary-form questions by
 * copying the corresponding facts from the full profile into structured fields.
 * Facts not on the form stay missing (the anti-rig: adaptive never sees the rest).
 */
export function applyAnswers(stage1: PatientFacts, form: SecondaryQuestion[], full: PatientFacts): PatientFacts {
  const out = clonePatientFacts(stage1);
  for (const q of form) {
    const path = q.mapsTo;
    if (path.startsWith("biomarkers.")) {
      const k = path.slice("biomarkers.".length);
      if (full.biomarkers[k] !== undefined) out.biomarkers[k] = full.biomarkers[k];
    } else if (path.startsWith("labs.")) {
      const k = path.slice("labs.".length);
      if (full.labs[k] !== undefined) out.labs[k] = full.labs[k];
    } else if (path === "prior_treatments[]") {
      const cls = q.fact_key.startsWith("treatment:") ? q.fact_key.slice("treatment:".length) : "";
      const found = drugsMatchingClass(cls, [...full.prior_treatments, ...full.medications]);
      for (const d of found) if (!out.prior_treatments.includes(d)) out.prior_treatments.push(d);
    } else if (path === "condition_stage") {
      if (full.condition_stage != null) out.condition_stage = full.condition_stage;
    } else if (path === "pregnant") {
      out.pregnant = full.pregnant;
    } else if (path === "comorbidities[]") {
      const tok = q.fact_key.split(":")[1]?.toLowerCase() ?? "";
      for (const c of full.comorbidities) if (tok && c.toLowerCase().includes(tok) && !out.comorbidities.includes(c)) out.comorbidities.push(c);
    }
  }
  return out;
}
