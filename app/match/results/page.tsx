"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { emitMatcherEvent, isEmbedModeFromWindow } from "@/lib/embed/events";
import type { LayeredMatchResult, MatchTier } from "@/lib/matching/layered/types";

interface MatchResponse {
  results: LayeredMatchResult[];
  removed_count: number;
  stats: {
    candidates: number;
    survivors: number;
    excluded: number;
    llm_used: boolean;
  };
}

const TIER_STYLE: Record<MatchTier, { ring: string; chip: string; dot: string }> = {
  strong: { ring: "border-emerald-200", chip: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  possible: { ring: "border-blue-200", chip: "bg-blue-50 text-blue-700", dot: "bg-blue-500" },
  needs_info: { ring: "border-amber-200", chip: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  unlikely: { ring: "border-gray-200", chip: "bg-gray-100 text-gray-500", dot: "bg-gray-400" },
};

function nctUrl(nct: string) {
  return `https://clinicaltrials.gov/study/${nct}`;
}

const EMPTY: MatchResponse = {
  results: [],
  removed_count: 0,
  stats: { candidates: 0, survivors: 0, excluded: 0, llm_used: false },
};

/** Read embed mode + the match payload stashed by the intake page (browser-only). */
function readMatchState(): { embedded: boolean; data: MatchResponse } {
  let data = EMPTY;
  try {
    const raw = sessionStorage.getItem("matchResults");
    if (raw) data = JSON.parse(raw) as MatchResponse;
  } catch {
    data = EMPTY;
  }
  return { embedded: isEmbedModeFromWindow(), data };
}

export default function ResultsPage() {
  // The results payload + embed flag live only in the browser (sessionStorage,
  // written by the intake page on navigation), so this page is inherently
  // client-only and reads them once on mount. The set-state-in-effect rule
  // targets derivable state; this is a legitimate one-shot external read.
  const [loaded, setLoaded] = useState<{ embedded: boolean; data: MatchResponse } | null>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    const state = readMatchState();
    setLoaded(state);
    if (state.data.results?.length) {
      emitMatcherEvent("results_shown", {
        mode: "patient",
        payload: { result_count: state.data.results.length },
      });
    }
  }, []);

  if (loaded === null) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading your matches…</p>
      </main>
    );
  }

  const { embedded, data } = loaded;
  const results = data.results ?? [];
  const hasResults = results.length > 0;

  // Opt-in AI review: re-run the same profile with the LLM verdict pass on. This
  // resolves the soft "needs more information" criteria and warms the per-profile
  // verdict cache. Slower (~tens of seconds cold); the deterministic results above
  // stay visible until it returns.
  async function runAiReview() {
    setAiLoading(true);
    setAiError(null);
    try {
      const raw = sessionStorage.getItem("matchProfile");
      const profile = raw ? JSON.parse(raw) : {};
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...profile, llm: true }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setAiError(body.error ?? "AI review failed. Please try again.");
        return;
      }
      const next = (await res.json()) as MatchResponse;
      sessionStorage.setItem("matchResults", JSON.stringify(next));
      setLoaded({ embedded, data: next });
      emitMatcherEvent("results_shown", {
        mode: "patient",
        payload: { result_count: next.results?.length ?? 0, ai: true },
      });
    } catch {
      setAiError("Unable to reach the server. Please try again.");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {!embedded && (
        <nav className="border-b border-gray-100 bg-white px-6 py-4 flex items-center justify-between">
          <Link href="/" aria-label="Home" className="inline-flex items-center">
            <Logo variant="primary" className="h-7 w-auto" />
          </Link>
          <Link href="/match">
            <Button variant="outline" size="sm">New search</Button>
          </Link>
        </nav>
      )}

      <div className="mx-auto max-w-2xl px-4 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            {hasResults ? `${results.length} potential ${results.length === 1 ? "trial" : "trials"} to review` : "No matching trials yet"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Ranked by how well each trial fits the details you shared. These are
            options to discuss with your care team — not a determination of
            eligibility.
            {!data.stats.llm_used && hasResults && (
              <> Detailed eligibility review was not run, so soft criteria show as &ldquo;needs more information.&rdquo;</>
            )}
          </p>

          {!data.stats.llm_used && hasResults && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button onClick={runAiReview} disabled={aiLoading} size="sm">
                {aiLoading ? "Reviewing eligibility with AI…" : "Run AI review"}
              </Button>
              <span className="text-xs text-gray-400">
                {aiLoading
                  ? "This can take up to a minute."
                  : "Resolves open criteria against your details — may take up to a minute."}
              </span>
            </div>
          )}
          {data.stats.llm_used && hasResults && (
            <p className="mt-2 text-xs text-emerald-700">
              ✓ AI eligibility review applied to the top matches.
            </p>
          )}
          {aiError && (
            <p className="mt-2 text-sm text-red-600" role="alert">
              {aiError}
            </p>
          )}
        </div>

        {!hasResults && (
          <div className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-600">
            We couldn&rsquo;t find recruiting trials matching that profile right now.
            Try a broader condition term, or adjust age/location, and search again.
            <div className="mt-4">
              <Link href="/match">
                <Button>Adjust search</Button>
              </Link>
            </div>
          </div>
        )}

        {results.map((r) => {
          const style = TIER_STYLE[r.tier] ?? TIER_STYLE.unlikely;
          const isOpen = open[r.nct_id] ?? false;
          return (
            <article
              key={r.nct_id}
              className={`rounded-lg border bg-white p-5 ${style.ring}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${style.chip}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                    {r.tier_label}
                  </span>
                  <h2 className="mt-2 text-base font-medium text-gray-900">{r.title}</h2>
                  <p className="mt-1 text-sm text-gray-600">{r.user_facing_summary}</p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-2xl font-semibold text-gray-900">{r.score_100}</div>
                  <div className="text-[11px] uppercase tracking-wide text-gray-400">fit score</div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                <span className="font-mono">{r.nct_id}</span>
                {r.distance_miles != null && <span>~{r.distance_miles} mi to nearest site</span>}
                <span>{Math.round(r.condition_relevance * 100)}% condition match</span>
              </div>

              <button
                type="button"
                onClick={() => setOpen((o) => ({ ...o, [r.nct_id]: !isOpen }))}
                className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                {isOpen ? "Hide details" : "Why this trial"}
              </button>

              {isOpen && (
                <div className="mt-3 space-y-3 border-t border-gray-100 pt-3 text-sm">
                  {r.explanation.why_fit.length > 0 && (
                    <ExplBlock title="Why it may fit" tone="text-emerald-700" items={r.explanation.why_fit} />
                  )}
                  {r.explanation.may_exclude.length > 0 && (
                    <ExplBlock title="May rule you out" tone="text-red-700" items={r.explanation.may_exclude} />
                  )}
                  {r.explanation.missing_info.length > 0 && (
                    <ExplBlock title="Needs more information" tone="text-amber-700" items={r.explanation.missing_info} />
                  )}
                  {r.explanation.what_to_ask.length > 0 && (
                    <ExplBlock title="What to ask your care team" tone="text-gray-700" items={r.explanation.what_to_ask} />
                  )}
                </div>
              )}

              <div className="mt-4">
                <a href={nctUrl(r.nct_id)} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm">View on ClinicalTrials.gov</Button>
                </a>
              </div>
            </article>
          );
        })}

        {data.removed_count > 0 && (
          <p className="text-center text-xs text-gray-400">
            {data.removed_count} {data.removed_count === 1 ? "trial was" : "trials were"} set
            aside because a hard eligibility rule clearly did not match.
          </p>
        )}

        <p className="pt-2 text-center text-xs text-gray-400">
          ClinicalMatchMate is informational and does not provide medical advice
          or guarantee eligibility. Always confirm with the trial team and your
          clinician.
        </p>
      </div>
    </main>
  );
}

function ExplBlock({ title, tone, items }: { title: string; tone: string; items: string[] }) {
  return (
    <div>
      <p className={`text-xs font-semibold uppercase tracking-wide ${tone}`}>{title}</p>
      <ul className="mt-1 space-y-1 text-gray-600">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-gray-300">•</span>
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
