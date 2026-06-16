import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { runLiveMatch } from "@/lib/matching/layered/matcher";
import { applyAnswersToFacts, type AnswerInput } from "@/lib/matching/layered/questions";
import type { PatientFacts } from "@/lib/matching/layered/types";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Patient match endpoint — wires the intake form to the layered matcher.
 *
 * Auth: the `proxy.ts` matcher already gates `/api/match/*` (401 for
 * unauthenticated users, skipped when DEV_BYPASS_AUTH=true). This route owns
 * input validation, intake → PatientFacts mapping, and the live, DB-backed
 * `runLiveMatch` call. The LLM verdict pass runs only when an ANTHROPIC_API_KEY
 * is configured; otherwise it falls back to deterministic-only matching (soft
 * criteria stay open, framed as "needs more information" — never as exclusions).
 */

interface IntakeBody {
  condition?: string;
  stage?: string;
  age?: number | string;
  sex?: string;
  pregnant?: boolean | null;
  biomarkers?: string;
  prior_treatments?: string;
  ecog?: number | string;
  zip?: string;
  travel_radius_miles?: number | string;
  llm?: boolean;
  max_results?: number;
  /** Secondary-form answers from the "Refine your matches" step (pre-LLM gate). */
  answers?: AnswerInput[];
}

/** "HER2 negative, EGFR positive; PD-L1 high" → { HER2: "negative", EGFR: "positive", "PD-L1": "high" } */
function parseBiomarkers(input: string | undefined): Record<string, string> {
  if (!input) return {};
  const out: Record<string, string> = {};
  for (const part of input.split(/[,;\n]+/)) {
    const tokens = part.trim().split(/\s+/).filter(Boolean);
    if (tokens.length < 2) continue;
    const value = tokens[tokens.length - 1].toLowerCase();
    const name = tokens.slice(0, -1).join(" ");
    if (name) out[name] = value;
  }
  return out;
}

function splitList(input: string | undefined): string[] {
  if (!input) return [];
  return input
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 30);
}

function toNumber(v: number | string | undefined): number | null {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

export async function POST(req: NextRequest) {
  let body: IntakeBody;
  try {
    body = (await req.json()) as IntakeBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const condition = (body.condition ?? "").trim();
  if (condition.length < 2) {
    return NextResponse.json(
      { error: "Please enter a condition or diagnosis." },
      { status: 400 }
    );
  }

  const sex = body.sex === "male" || body.sex === "female" ? body.sex : null;
  const ecog = toNumber(body.ecog);
  const labs: Record<string, number> = {};
  if (ecog != null && ecog >= 0 && ecog <= 5) labs.ECOG = ecog;

  let facts: PatientFacts = {
    age: toNumber(body.age),
    sex,
    pregnant: typeof body.pregnant === "boolean" ? body.pregnant : null,
    conditions: [condition],
    condition_stage: body.stage?.trim() || null,
    comorbidities: [],
    biomarkers: parseBiomarkers(body.biomarkers),
    prior_treatments: splitList(body.prior_treatments),
    medications: [],
    labs,
    zip: body.zip?.trim() || null,
    lat: null,
    lng: null,
    travel_radius_miles: toNumber(body.travel_radius_miles),
    preferences: {},
  };

  // Fold in any "Refine your matches" answers (the pre-LLM gate) before matching.
  if (Array.isArray(body.answers) && body.answers.length > 0) {
    facts = applyAnswersToFacts(facts, body.answers.slice(0, 20));
  }

  // Deterministic by default (instant, honest "needs more info" for soft
  // criteria). The AI verdict pass is an explicit opt-in (`llm:true`, e.g. the
  // "Run AI review" button on the results page) and needs an ANTHROPIC_API_KEY.
  const llm = (body.llm ?? false) && !!process.env.ANTHROPIC_API_KEY;

  let supabase;
  try {
    supabase = createServiceClient();
  } catch {
    return NextResponse.json(
      { error: "Trial database is not configured." },
      { status: 503 }
    );
  }

  try {
    // Hard per-match cost ceiling (configurable; defaults to $0.50). Caps how
    // many criteria the LLM reviews — over-cap criteria degrade to "needs info".
    const maxCostUsd = Number(process.env.MAX_MATCH_COST_USD ?? "0.5") || undefined;

    const match = await runLiveMatch(supabase, facts, {
      llm,
      model: process.env.ANTHROPIC_MODEL,
      candidateLimit: 500,
      maxCostUsd,
    });

    const max = typeof body.max_results === "number" ? body.max_results : 25;
    return NextResponse.json({
      results: match.results.slice(0, max),
      removed_count: match.removed.length,
      suggested_questions: match.suggested_questions,
      stats: { ...match.stats, llm_used: llm },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Matching failed.";
    // Surface a clean message; never leak stack/keys to the client.
    return NextResponse.json(
      { error: "Unable to run the match right now.", detail: message.slice(0, 200) },
      { status: 500 }
    );
  }
}
