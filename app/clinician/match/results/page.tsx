"use client";

// The results page hydrates state from sessionStorage on mount, which is a
// browser-only side effect that legitimately requires setState inside useEffect.
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { emitMatcherEvent } from "@/lib/embed/events";
import type { TrialMatchResult } from "@/lib/schema/ctml";
import type { RetrievalResult, RetrievalCandidate } from "@/lib/matching/retrieval";

interface EnrichedResult extends TrialMatchResult {
  brief_title?: string | null;
  title?: string;
}

const STATUS_COLORS = {
  possible_match: "bg-green-100 text-green-800 border-green-200",
  insufficient_info: "bg-amber-100 text-amber-800 border-amber-200",
  likely_excluded: "bg-red-100 text-red-800 border-red-200",
};

const STATUS_LABELS = {
  possible_match: "Possible match",
  insufficient_info: "Insufficient info",
  likely_excluded: "Likely excluded",
};

export default function ClinicianResultsPage() {
  const router = useRouter();
  const [results, setResults] = useState<EnrichedResult[]>([]);
  const [candidates, setCandidates] = useState<RetrievalCandidate[]>([]);
  const [condition, setCondition] = useState("");
  const [reasoning, setReasoning] = useState(false);
  const [reasoningDone, setReasoningDone] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("clinicianMatchResults");
    const profileRaw = sessionStorage.getItem("clinicianMatchProfile");
    if (!raw || !profileRaw) { router.push("/clinician/match"); return; }

    const data = JSON.parse(raw) as RetrievalResult;
    const profile = JSON.parse(profileRaw);
    setCondition(profile.condition ?? "");
    setCandidates(data.candidates);

    const placeholders: EnrichedResult[] = data.candidates.map((c) => ({
      nct_id: c.nct_id, user_id: "", retrieval_score: c.retrieval_score,
      reasoning_score: 0, match_status: "insufficient_info" as const,
      criteria_results: [], hard_exclusions: [], unknowns: [],
      patient_summary: "Evaluating…", brief_title: c.brief_title,
      title: c.title, created_at: new Date().toISOString(),
    }));
    setResults(placeholders);
    emitMatcherEvent("results_shown", {
      mode: "clinician",
      payload: { candidate_count: placeholders.length },
    });

    setReasoning(true);
    fetch("/api/match/reason", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ candidates: data.candidates, profile }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Reasoning failed");
        const json = await res.json() as { ranked: EnrichedResult[] };
        const enriched = json.ranked.map((r) => {
          const cand = data.candidates.find((c) => c.nct_id === r.nct_id);
          return { ...r, brief_title: cand?.brief_title, title: cand?.title };
        });
        setResults(enriched);
        setReasoningDone(true);
      })
      .catch(() => setReasoningDone(true))
      .finally(() => setReasoning(false));
  }, [router]);

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="border-b border-gray-100 bg-white px-6 py-4 flex items-center justify-between">
        <Link href="/" aria-label="Home" className="inline-flex items-center"><Logo variant="primary" className="h-7 w-auto" /></Link>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-blue-700 bg-blue-50 border border-blue-100 rounded px-2 py-1">Clinician Mode</span>
          <Link href="/clinician/match" className="text-sm text-blue-600 hover:underline">New search</Link>
        </div>
      </nav>

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              Results for: <span className="text-blue-600">{condition}</span>
            </h1>
            <p
              aria-live="polite"
              aria-atomic="true"
              className="text-sm text-gray-500 mt-1"
            >
              {results.length} candidates
              {reasoning && " · running eligibility analysis…"}
              {reasoningDone && " · analysis complete"}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {results.map((result, i) => (
            <Card key={result.nct_id} className="border border-gray-200">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs text-gray-400">#{i + 1}</span>
                      <Badge variant="outline" className={`text-xs border ${STATUS_COLORS[result.match_status]}`}>
                        {STATUS_LABELS[result.match_status]}
                      </Badge>
                      <span className="text-xs text-gray-400 font-mono">{result.nct_id}</span>
                    </div>
                    <CardTitle className="text-sm font-semibold text-gray-900 leading-snug">
                      {result.brief_title ?? result.title ?? result.nct_id}
                    </CardTitle>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <div className="text-xs text-gray-500">Retrieval: <span className="font-mono font-medium">{result.retrieval_score.toFixed(2)}</span></div>
                    <div className="text-xs text-gray-500">Reasoning: <span className="font-mono font-medium">{result.reasoning_score.toFixed(2)}</span></div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {result.hard_exclusions.length > 0 && (
                  <div className="rounded bg-red-50 border border-red-100 px-3 py-2 text-xs text-red-800">
                    <span className="font-semibold">Hard exclusions:</span> {result.hard_exclusions.join(", ")}
                  </div>
                )}
                {result.unknowns.length > 0 && (
                  <div className="rounded bg-amber-50 border border-amber-100 px-3 py-2 text-xs text-amber-800">
                    <span className="font-semibold">Unknowns ({result.unknowns.length}):</span> Additional clinical data needed to evaluate {result.unknowns.slice(0, 3).join(", ")}{result.unknowns.length > 3 ? ` +${result.unknowns.length - 3} more` : ""}.
                  </div>
                )}

                {result.criteria_results.length > 0 && (
                  <>
                    <Button variant="ghost" size="sm" className="text-xs px-0 h-auto text-blue-600"
                      onClick={() => setExpanded(expanded === result.nct_id ? null : result.nct_id)}>
                      {expanded === result.nct_id ? "Hide criteria" : `Show ${result.criteria_results.length} criteria`}
                    </Button>
                    {expanded === result.nct_id && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-gray-100">
                              <th className="text-left py-1.5 px-2 text-gray-500 font-medium w-12">ID</th>
                              <th className="text-left py-1.5 px-2 text-gray-500 font-medium w-20">Type</th>
                              <th className="text-left py-1.5 px-2 text-gray-500 font-medium w-20">Result</th>
                              <th className="text-left py-1.5 px-2 text-gray-500 font-medium">Explanation</th>
                            </tr>
                          </thead>
                          <tbody>
                            {result.criteria_results.map((cr) => (
                              <tr key={cr.criterion_id} className={`border-b border-gray-50 ${
                                cr.result === "met" ? "bg-green-50/50" :
                                cr.result === "not_met" ? "bg-red-50/50" : ""}`}>
                                <td className="py-1.5 px-2 font-mono text-gray-400">{cr.criterion_id}</td>
                                <td className="py-1.5 px-2 capitalize text-gray-600">{cr.type}</td>
                                <td className="py-1.5 px-2 font-medium capitalize">{cr.result.replace("_", " ")}</td>
                                <td className="py-1.5 px-2 text-gray-700">{cr.explanation}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                )}

                <div className="flex gap-3 pt-1">
                  <a href={`https://clinicaltrials.gov/study/${result.nct_id}`}
                    target="_blank" rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline">
                    ClinicalTrials.gov →
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <p className="text-xs text-gray-500 leading-relaxed border-t border-gray-100 pt-4">
          AI-assisted prescreening intended for review by the study team. Eligibility
          assessments here are <strong>potentially relevant</strong> matches —
          final eligibility is determined by the study team. Supports, does not replace,
          professional judgment.
        </p>
      </div>
    </main>
  );
}
