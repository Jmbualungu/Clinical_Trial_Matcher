"use client";

// The results page hydrates state from sessionStorage on mount, which is a
// browser-only side effect that legitimately requires setState inside useEffect.
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { useRouter } from "next/navigation";
import { MatchCard } from "@/components/results/MatchCard";
import { trackEvent } from "@/lib/analytics";
import { emitMatcherEvent } from "@/lib/embed/events";
import type { TrialMatchResult } from "@/lib/schema/ctml";
import type { RetrievalResult, RetrievalCandidate } from "@/lib/matching/retrieval";

const REASON_LIMIT = 5; // Only reason over top N for demo speed

interface EnrichedResult extends TrialMatchResult {
  brief_title?: string | null;
  title?: string;
}

export default function ResultsPage() {
  const router = useRouter();
  const [candidates, setCandidates] = useState<RetrievalCandidate[]>([]);
  const [results, setResults] = useState<EnrichedResult[]>([]);
  const [condition, setCondition] = useState("");
  const [reasoning, setReasoning] = useState(false);
  const [reasoningDone, setReasoningDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("matchResults");
    const profileRaw = sessionStorage.getItem("matchProfile");
    if (!raw || !profileRaw) { router.push("/match"); return; }

    const data = JSON.parse(raw) as RetrievalResult;
    const profile = JSON.parse(profileRaw);
    setCondition(profile.condition ?? "");
    setCandidates(data.candidates ?? []);
    trackEvent({ event_type: "results_viewed", condition: profile.condition, result_count: data.candidates?.length, mode: "patient" });

    // Build placeholder results from retrieval candidates immediately
    const placeholders: EnrichedResult[] = data.candidates.map((c) => ({
      nct_id: c.nct_id,
      user_id: "",
      retrieval_score: c.retrieval_score,
      reasoning_score: 0,
      match_status: "insufficient_info" as const,
      criteria_results: [],
      hard_exclusions: [],
      unknowns: [],
      patient_summary: "Evaluating your eligibility for this trial…",
      brief_title: c.brief_title,
      title: c.title,
      created_at: new Date().toISOString(),
    }));
    setResults(placeholders);
    emitMatcherEvent("results_shown", {
      mode: "patient",
      payload: { candidate_count: placeholders.length },
    });

    // Kick off Stage 2 reasoning in background
    setReasoning(true);
    fetch("/api/match/reason", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        candidates: data.candidates.slice(0, REASON_LIMIT),
        profile: {
          user_id: "guest",
          conditions: [profile.condition],
          age: profile.age,
          sex: profile.sex,
          location: profile.location,
        },
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 401) { router.push("/auth/login?returnTo=/match/results"); return; }
          throw new Error("Reasoning request failed");
        }
        const json = await res.json() as { ranked: EnrichedResult[] };
        // Enrich with title from candidates
        const enriched = json.ranked.map((r) => {
          const cand = data.candidates.find((c) => c.nct_id === r.nct_id);
          return { ...r, brief_title: cand?.brief_title, title: cand?.title };
        });
        setResults(enriched);
        setReasoningDone(true);
      })
      .catch(() => {
        setError("Could not load full eligibility details. Showing initial matches.");
        setReasoningDone(true);
      })
      .finally(() => setReasoning(false));
  }, [router]);

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="border-b border-gray-100 bg-white px-6 py-4 flex items-center justify-between">
        <Link href="/" aria-label="Home" className="inline-flex items-center"><Logo variant="primary" className="h-7 w-auto" /></Link>
        <Link href="/match" className="text-sm text-blue-600 hover:underline">New search</Link>
      </nav>

      <div className="flex-1 max-w-2xl mx-auto w-full px-4 py-8 space-y-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Trials for <span className="text-blue-600">{condition}</span>
          </h1>
          <p
            aria-live="polite"
            aria-atomic="true"
            className="text-sm text-gray-500 mt-1"
          >
            {results.length} results
            {reasoning && " · evaluating eligibility…"}
            {reasoningDone && " · eligibility evaluated"}
          </p>
        </div>

        {error && (
          <div className="rounded-md bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
            {error}
          </div>
        )}

        {results.length === 0 && !reasoning && (
          <div className="text-center py-16 text-gray-500">
            <p className="text-base font-medium">No trials found</p>
            <p className="text-sm mt-1">Try adjusting your condition or location.</p>
            <a href="/match" className="mt-4 inline-block text-sm text-blue-600 hover:underline">
              Try a different search
            </a>
          </div>
        )}

        <div className="space-y-4">
          {results.map((result, i) => (
            <MatchCard key={result.nct_id} result={result} rank={i + 1} />
          ))}
        </div>

        <p className="text-xs text-center text-gray-400 pt-4">
          These results are for informational purposes only. Always consult a healthcare provider before enrolling in a clinical trial.
        </p>
      </div>
    </main>
  );
}
