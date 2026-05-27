/**
 * POST /api/match/reason
 *
 * Stage 2: LLM criterion-by-criterion reasoning.
 * Takes a retrieval shortlist + user profile, loads CTML JSON for each
 * candidate, and returns ranked TrialMatchResults with explanations.
 *
 * Body: { candidates: RetrievalCandidate[], profile: UserProfile }
 * Response: { results: TrialMatchResult[], ranked: TrialMatchResult[] }
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { reasonCandidate, type UserProfile } from "@/lib/matching/reasoning";
import { parseEligibility, PARSER_VERSION } from "@/lib/parsers/eligibility-parser";
import { upsertEligibilityStructured } from "@/lib/parsers/eligibility-cache";
import type { RetrievalCandidate } from "@/lib/matching/retrieval";
import type { TrialMatchResult } from "@/lib/schema/ctml";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      candidates: RetrievalCandidate[];
      profile: UserProfile;
    };

    if (!body.candidates?.length || !body.profile) {
      return NextResponse.json(
        { error: "candidates and profile are required" },
        { status: 400 }
      );
    }

    // Enforce shortlist limit — never reason over more than 50 candidates
    const candidates = body.candidates.slice(0, 50);
    const profile = body.profile;

    // Auth check — skipped in dev when DEV_BYPASS_AUTH=true
    const devBypass = process.env.DEV_BYPASS_AUTH === "true";
    let userId = "dev-user";
    if (!devBypass) {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      userId = user.id;
    }

    // Service role client for all DB reads/writes in this route
    const supabase = createServiceClient();

    const results: TrialMatchResult[] = [];

    for (const candidate of candidates) {
      // 1. Load pre-parsed CTML if available, otherwise parse on-the-fly.
      //    A cached row only counts as a hit if it was produced by the current
      //    parser version — stale rows are re-parsed and overwritten below.
      const { data: structured } = await supabase
        .from("trial_eligibility_structured")
        .select("ctml_json, parser_version")
        .eq("nct_id", candidate.nct_id)
        .single();

      let ctml =
        structured?.parser_version === PARSER_VERSION
          ? structured.ctml_json
          : undefined;

      if (!ctml) {
        // Parse on-the-fly from raw text
        const { data: raw } = await supabase
          .from("trial_eligibility_raw")
          .select("raw_criteria_text, min_age, max_age, sex, accepts_healthy_volunteers")
          .eq("nct_id", candidate.nct_id)
          .single();

        if (raw) {
          ctml = await parseEligibility({
            nct_id: candidate.nct_id,
            raw_criteria_text: raw.raw_criteria_text,
            min_age: raw.min_age,
            max_age: raw.max_age,
            sex: raw.sex,
            accepts_healthy_volunteers: raw.accepts_healthy_volunteers,
          });

          // Write back to the cache so this trial is never re-parsed on a later
          // request. Best-effort: a cache-write failure must not break the match.
          // Don't cache failed parses — leave them for a future retry.
          if (ctml.parse_confidence !== "failed") {
            try {
              await upsertEligibilityStructured(supabase, ctml);
            } catch (cacheErr) {
              console.warn(
                `[/api/match/reason] cache write-back failed for ${candidate.nct_id}:`,
                (cacheErr as Error).message
              );
            }
          }
        }
      }

      if (!ctml) continue;

      // 2. Run LLM reasoning
      const result = await reasonCandidate(candidate, ctml, profile);

      const fullResult: TrialMatchResult = {
        ...result,
        user_id: userId,
        created_at: new Date().toISOString(),
      };

      results.push(fullResult);

      // 3. Persist to trial_match_result
      await supabase.from("trial_match_result").upsert({
        user_id: userId,
        nct_id: candidate.nct_id,
        retrieval_score: fullResult.retrieval_score,
        reasoning_score: fullResult.reasoning_score,
        match_status: fullResult.match_status,
        explanation_payload: fullResult,
        freshness_verified_at: null,
      });
    }

    // 4. Rank: possible_match first, then by combined score
    const ranked = [...results].sort((a, b) => {
      const statusOrder = { possible_match: 0, insufficient_info: 1, likely_excluded: 2 };
      const statusDiff =
        (statusOrder[a.match_status] ?? 1) - (statusOrder[b.match_status] ?? 1);
      if (statusDiff !== 0) return statusDiff;
      const scoreA = a.retrieval_score * 0.4 + a.reasoning_score * 0.6;
      const scoreB = b.retrieval_score * 0.4 + b.reasoning_score * 0.6;
      return scoreB - scoreA;
    });

    ranked.forEach((r, i) => { r.final_rank = i + 1; });

    return NextResponse.json({ results, ranked });
  } catch (err) {
    console.error("[/api/match/reason]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
