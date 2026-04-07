/**
 * POST /api/match/retrieve
 *
 * Stage 1: Deterministic SQL narrowing.
 * Returns a scored candidate shortlist for a given user profile.
 * This endpoint does NOT call the LLM for reasoning — that is Stage 2.
 *
 * Body: RetrievalInput
 * Response: RetrievalResult
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { retrieveCandidates, type RetrievalInput } from "@/lib/matching/retrieval";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as RetrievalInput;

    if (!body.condition || body.condition.trim().length < 2) {
      return NextResponse.json(
        { error: "condition is required and must be at least 2 characters" },
        { status: 400 }
      );
    }

    // Auth check — skipped in dev when DEV_BYPASS_AUTH=true
    if (process.env.DEV_BYPASS_AUTH !== "true") {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    // Use service role client for trial data reads (public data, not user-linked)
    const serviceClient = createServiceClient();

    const input: RetrievalInput = {
      condition: body.condition.trim(),
      age: body.age,
      sex: body.sex,
      location: body.location,
      max_results: Math.min(body.max_results ?? 50, 100),
    };

    const result = await retrieveCandidates(serviceClient, input);

    return NextResponse.json(result);
  } catch (err) {
    console.error("[/api/match/retrieve]", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
