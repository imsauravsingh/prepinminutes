"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, ShieldCheck, X, XCircle } from "lucide-react";
import { backendApi } from "@/lib/api-client";

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
}

interface QuizResultItem {
  id: string;
  correct: boolean;
  selectedIndex: number;
  correctIndex: number;
  explanation: string;
}

/**
 * Verification gate required before a candidate can mark a topic complete directly
 * without stepping through every part of the lesson. Must pass >= 2 of 3 questions.
 */
export function MarkCompleteQuizModal({
  slug,
  topicTitle,
  open,
  onClose,
  onPassed,
}: {
  slug: string;
  topicTitle: string;
  open: boolean;
  onClose: () => void;
  onPassed: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [passScore, setPassScore] = useState(2);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [outcome, setOutcome] = useState<{
    passed: boolean;
    score: number;
    total: number;
    results: QuizResultItem[];
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError(null);
    setOutcome(null);
    setAnswers({});
    backendApi
      .getTopicQuickCheck(slug)
      .then((res) => {
        if (!active) return;
        setQuestions(res.questions);
        setPassScore(res.passScore || 2);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load verification questions.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, slug]);

  if (!open) return null;

  const allAnswered = questions.length === 3 && [0, 1, 2].every((i) => answers[i] !== undefined);

  const handleSubmit = async () => {
    if (!allAnswered || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await backendApi.submitTopicQuickCheck(slug, [answers[0], answers[1], answers[2]]);
      setOutcome({ passed: res.passed, score: res.score, total: res.total, results: res.results });
      if (res.passed) onPassed();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not grade your answers.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border-2 border-[#2a2622] bg-white shadow-[5px_6px_0_#2a2622]">
        <div className="flex items-start justify-between gap-3 border-b border-[#ede6db] bg-[#fff7f3] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand text-white">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-[17px] font-extrabold text-ink">Quick check before completing</h2>
              <p className="text-[12.5px] text-ink-muted">
                Pass {passScore} of {questions.length || 3} questions to mark <b>{topicTitle}</b> complete.
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-ink-muted hover:bg-white hover:text-ink">
            <X className="size-5" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-ink-muted">
              <Loader2 className="size-4 animate-spin text-brand" />
              Preparing quick verification questions…
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
          ) : (
            <>
              {outcome && (
                <div
                  className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-sm ${
                    outcome.passed
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-amber-200 bg-amber-50 text-amber-900"
                  }`}
                >
                  {outcome.passed ? (
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 size-5 shrink-0 text-amber-600" />
                  )}
                  <div>
                    <p className="font-bold">
                      {outcome.passed
                        ? `Passed (${outcome.score}/${outcome.total}) — marked complete!`
                        : `Scored ${outcome.score}/${outcome.total} — walk through the lesson first`}
                    </p>
                    <p className="mt-0.5 text-[12.5px]">
                      {outcome.passed
                        ? "Your progress is saved and updated in your sidebar menu."
                        : `You need at least ${passScore}/${outcome.total} right to mark this complete without finishing the lesson.`}
                    </p>
                  </div>
                </div>
              )}

              {questions.map((q, qi) => {
                const resItem = outcome?.results.find((r) => r.id === q.id);
                return (
                  <div key={q.id} className="rounded-2xl border border-[#ede6db] bg-[#fcfaf7] p-4">
                    <p className="text-[13.5px] font-bold text-ink">
                      {qi + 1}. {q.question}
                    </p>
                    <div className="mt-2.5 flex flex-col gap-1.5">
                      {q.options.map((opt, oi) => {
                        const picked = answers[qi] === oi;
                        const isCorrect = resItem && resItem.correctIndex === oi;
                        const isWrongPick = resItem && picked && !resItem.correct;
                        const cls = isCorrect
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                          : isWrongPick
                            ? "border-red-400 bg-red-50 text-red-900"
                            : picked
                              ? "border-brand bg-[#fff1ea] text-ink"
                              : "border-[#e6ddd1] bg-white text-ink hover:border-brand/40";
                        return (
                          <button
                            key={oi}
                            type="button"
                            disabled={Boolean(outcome)}
                            onClick={() => setAnswers((p) => ({ ...p, [qi]: oi }))}
                            className={`rounded-xl border px-3 py-2 text-left text-[13px] transition-colors ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {resItem?.explanation && (
                      <p className="mt-2 text-[12px] text-ink-muted">{resItem.explanation}</p>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#ede6db] px-5 py-3.5">
          {outcome ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-brand px-5 py-2 text-[13.5px] font-semibold text-white"
            >
              {outcome.passed ? "Done" : "Open lesson to review"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#e6ddd1] bg-white px-4 py-2 text-[13px] font-semibold text-ink hover:bg-[#faf6f0]"
              >
                Continue lesson
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!allAnswered || submitting || loading}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2 text-[13.5px] font-semibold text-white disabled:opacity-50"
              >
                {submitting && <Loader2 className="size-3.5 animate-spin" />}
                Submit &amp; Verify
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
