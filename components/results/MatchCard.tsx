"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TrialMatchResult } from "@/lib/schema/ctml";

interface Props {
  result: TrialMatchResult & { title?: string; brief_title?: string | null };
  rank: number;
}

const STATUS_STYLES = {
  possible_match: {
    badge: "bg-green-100 text-green-800 border-green-200",
    label: "Possibly eligible",
    border: "border-green-200",
  },
  insufficient_info: {
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    label: "Need more info",
    border: "border-amber-200",
  },
  likely_excluded: {
    badge: "bg-red-100 text-red-800 border-red-200",
    label: "Likely not a match",
    border: "border-red-200",
  },
};

export function MatchCard({ result, rank }: Props) {
  const [expanded, setExpanded] = useState(false);
  const style = STATUS_STYLES[result.match_status];
  const displayTitle = result.brief_title ?? result.title ?? result.nct_id;

  return (
    <Card className={`border ${style.border} transition-shadow hover:shadow-md`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium text-gray-400">#{rank}</span>
              <Badge className={`text-xs border ${style.badge}`} variant="outline">
                {style.label}
              </Badge>
            </div>
            <CardTitle className="text-base font-semibold text-gray-900 leading-snug line-clamp-2">
              {displayTitle}
            </CardTitle>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Plain-language summary */}
        <p className="text-sm text-gray-700 leading-relaxed">
          {result.patient_summary}
        </p>

        {/* Unknowns callout */}
        {result.unknowns.length > 0 && (
          <div className="rounded-md bg-amber-50 border border-amber-100 px-3 py-2 text-xs text-amber-800">
            {result.unknowns.length} eligibility{" "}
            {result.unknowns.length === 1 ? "requirement" : "requirements"} couldn&apos;t
            be evaluated without more information.
          </div>
        )}

        {/* Expandable criterion breakdown */}
        {result.criteria_results.length > 0 && (
          <div>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-blue-600 hover:text-blue-700 px-0 h-auto"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Hide details" : "Why this result?"}
            </Button>

            {expanded && (
              <div className="mt-3 space-y-2">
                {result.criteria_results.slice(0, 10).map((cr) => (
                  <div
                    key={cr.criterion_id}
                    className={`rounded px-3 py-2 text-xs border ${
                      cr.result === "met"
                        ? "bg-green-50 border-green-100 text-green-900"
                        : cr.result === "not_met"
                        ? "bg-red-50 border-red-100 text-red-900"
                        : "bg-gray-50 border-gray-100 text-gray-700"
                    }`}
                  >
                    <span className="font-medium capitalize">{cr.result.replace("_", " ")}</span>
                    {" — "}
                    {cr.explanation}
                  </div>
                ))}
                {result.criteria_results.length > 10 && (
                  <p className="text-xs text-gray-400">
                    +{result.criteria_results.length - 10} more criteria
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* CTA */}
        <div className="flex gap-2 pt-1">
          <a
            href={`https://clinicaltrials.gov/study/${result.nct_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-600 hover:underline"
          >
            View on ClinicalTrials.gov →
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
