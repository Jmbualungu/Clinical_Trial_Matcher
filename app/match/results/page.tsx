"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emitMatcherEvent, isEmbedModeFromWindow } from "@/lib/embed/events";
import type { LayeredMatchResult, MatchTier } from "@/lib/matching/layered/types";
import type { SecondaryQuestion } from "@/lib/matching/layered/question-bank";
import type { AnswerInput } from "@/lib/matching/layered/questions";

interface MatchResponse {
  results: LayeredMatchResult[];
  removed_count: number;
  suggested_questions?: SecondaryQuestion[];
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

interface Loaded {
  embedded: boolean;
  data: MatchResponse;
  answers: AnswerInput[];
}

/** Read embed mode + the match payload + accumulated answers (browser-only). */
function readMatchState(): Loaded {
  let data = EMPTY;
  let answers: AnswerInput[] = [];
  try {
    const raw = sessionStorage.getItem("matchResults");
    if (raw) data = JSON.parse(raw) as MatchResponse;
    const a = sessionStorage.getItem("matchAnswers");
    if (a) answers = JSON.parse(a) as AnswerInput[];
  } catch {
    data = EMPTY;
  }
  return { embedded: isEmbedModeFromWindow(), data, answers };
}

/** Merge new answers into the accumulated set; latest answer per write-path wins. */
function mergeAnswers(prev: AnswerInput[], next: AnswerInput[]): AnswerInput[] {
  const byPath = new Map(prev.map((a) => [a.mapsTo, a]));
  for (const a of next) byPath.set(a.mapsTo, a);
  return [...byPath.values()];
}

export default function ResultsPage() {
  // The results payload + embed flag live only in the browser (sessionStorage,
  // written by the intake page on navigation), so this page is inherently
  // client-only and reads them once on mount. The set-state-in-effect rule
  // targets derivable state; this is a legitimate one-shot external read.
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [refining, setRefining] = useState(false);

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

  const { embedded, data, answers } = loaded;
  const results = data.results ?? [];
  const hasResults = results.length > 0;
  const questions = data.suggested_questions ?? [];

  // Re-run the stored profile with the accumulated answers folded in. `llm`
  // controls whether the (paid) verdict pass runs. Used by both "Run AI review"
  // and the Refine step so answers always travel with the request.
  async function rerun(opts: { llm: boolean; newAnswers?: AnswerInput[] }) {
    const merged = mergeAnswers(answers, opts.newAnswers ?? []);
    const raw = sessionStorage.getItem("matchProfile");
    const profile = raw ? JSON.parse(raw) : {};
    const res = await fetch("/api/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...profile, answers: merged, llm: opts.llm }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error ?? "Something went wrong. Please try again.");
    }
    const next = (await res.json()) as MatchResponse;
    sessionStorage.setItem("matchResults", JSON.stringify(next));
    sessionStorage.setItem("matchAnswers", JSON.stringify(merged));
    setLoaded({ embedded, data: next, answers: merged });
    return next;
  }

  // Opt-in AI review (the expensive last mile). Folds in any answers given.
  async function runAiReview() {
    setAiLoading(true);
    setAiError(null);
    try {
      const next = await rerun({ llm: true });
      emitMatcherEvent("results_shown", {
        mode: "patient",
        payload: { result_count: next.results?.length ?? 0, ai: true },
      });
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Unable to reach the server.");
    } finally {
      setAiLoading(false);
    }
  }

  // Refine: apply the secondary-form answers and re-run deterministically (free,
  // instant). This is the pre-LLM gate — sharpen the set before paying for AI.
  async function applyRefine(newAnswers: AnswerInput[]) {
    if (newAnswers.length === 0) return;
    setRefining(true);
    setAiError(null);
    try {
      await rerun({ llm: false, newAnswers });
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Unable to reach the server.");
    } finally {
      setRefining(false);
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
              <Button onClick={runAiReview} disabled={aiLoading || refining} size="sm">
                {aiLoading ? "Reviewing eligibility with AI…" : "Run AI review"}
              </Button>
              <span className="text-xs text-gray-400">
                {aiLoading
                  ? "This can take up to a minute."
                  : questions.length > 0
                    ? "Tip: answer the questions below first — AI review is more accurate (and worth the wait) once they're filled in."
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

        {questions.length > 0 && (
          <RefineCard
            key={results.length + ":" + questions.map((q) => q.mapsTo).join(",")}
            questions={questions}
            busy={refining || aiLoading}
            onApply={applyRefine}
          />
        )}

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

/**
 * "Refine your matches" — the pre-LLM gate. Renders the highest-value missing-fact
 * questions; answering them re-runs matching (free) with the answers folded in,
 * sharpening the set before the patient spends on AI review.
 */
function RefineCard({
  questions,
  busy,
  onApply,
}: {
  questions: SecondaryQuestion[];
  busy: boolean;
  onApply: (answers: AnswerInput[]) => void;
}) {
  const [draft, setDraft] = useState<Record<string, string>>({});

  function set(mapsTo: string, value: string) {
    setDraft((d) => ({ ...d, [mapsTo]: value }));
  }

  function submit() {
    const answers: AnswerInput[] = questions
      .filter((q) => (draft[q.mapsTo] ?? "").trim() !== "")
      .map((q) => ({ mapsTo: q.mapsTo, answer_type: q.answer_type, value: draft[q.mapsTo], store_term: q.store_term }));
    onApply(answers);
  }

  const answeredCount = questions.filter((q) => (draft[q.mapsTo] ?? "").trim() !== "").length;

  return (
    <section className="rounded-lg border border-blue-200 bg-blue-50/40 p-5">
      <h2 className="text-base font-semibold text-gray-900">Refine your matches</h2>
      <p className="mt-1 text-sm text-gray-600">
        A few quick questions resolve the most common eligibility gaps. Answer what
        you can — it sharpens the list and makes AI review more accurate. Skip
        anything you don&rsquo;t know.
      </p>

      <div className="mt-4 space-y-5">
        {questions.map((q) => (
          <div key={q.mapsTo}>
            <p className="text-sm font-medium text-gray-900">{q.question}</p>
            <p className="mt-0.5 text-xs text-gray-500">{q.lay_explanation}</p>
            <div className="mt-2">
              {q.answer_type === "number" ? (
                <Input
                  type="number"
                  inputMode="decimal"
                  className="max-w-[200px] bg-white"
                  placeholder="Enter a value"
                  value={draft[q.mapsTo] ?? ""}
                  onChange={(e) => set(q.mapsTo, e.target.value)}
                />
              ) : q.answer_type === "text" ? (
                <Input
                  className="max-w-sm bg-white"
                  value={draft[q.mapsTo] ?? ""}
                  onChange={(e) => set(q.mapsTo, e.target.value)}
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(q.options ?? ["Yes", "No"]).map((opt) => {
                    const active = draft[q.mapsTo] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => set(q.mapsTo, active ? "" : opt)}
                        className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                          active
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-gray-300 bg-white text-gray-700 hover:border-blue-400"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <Button onClick={submit} disabled={busy || answeredCount === 0} size="sm">
          {busy ? "Updating…" : `Apply ${answeredCount || ""} answer${answeredCount === 1 ? "" : "s"}`.trim()}
        </Button>
        <span className="text-xs text-gray-400">Updates your matches instantly — no AI cost.</span>
      </div>
    </section>
  );
}
