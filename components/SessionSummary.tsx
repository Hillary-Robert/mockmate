import type { Question, SessionResult } from "@/lib/types";
import { scoreColor } from "./FeedbackCard";

type Props = {
  questions: Question[];
  results: SessionResult[];
  onPractiseAgain: (questions: Question[]) => void;
  onNewSession: () => void;
  onViewHistory: () => void;
};

const WEAK_SCORE = 7;

export default function SessionSummary({
  questions,
  results,
  onPractiseAgain,
  onNewSession,
  onViewHistory,
}: Props) {
  const scores = results.map((r) => r.feedback.score);
  const average = scores.length
    ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
    : null;

  const sorted = [...results].sort((a, b) => b.feedback.score - a.feedback.score);
  const best = sorted[0];
  const weakest = sorted.length > 1 ? sorted[sorted.length - 1] : null;

  // A main question is weak if it was skipped or scored below 7
  const weakQuestions = questions.filter((q) => {
    const result = results.find((r) => r.question.id === q.id);
    return !result || result.feedback.score < WEAK_SCORE;
  });
  const skipped = questions.filter((q) => !results.some((r) => r.question.id === q.id));

  function practiseWeak() {
    // New IDs so the retry is saved as a new attempt in history
    onPractiseAgain(weakQuestions.map((q) => ({ ...q, id: crypto.randomUUID() })));
  }

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 p-5 sm:p-6 motion-safe:animate-fade-in">
      <div className="text-center">
        <p className="mb-1 text-sm font-semibold text-slate-500">Session complete 🎉</p>
        {average !== null ? (
          <>
            <p className={`text-5xl font-bold ${scoreColor(average)}`}>{average}/10</p>
            <p className="mt-1 text-sm text-slate-500">
              Average across {results.length} answer{results.length === 1 ? "" : "s"}
              {skipped.length > 0 && ` · ${skipped.length} skipped`}
            </p>
          </>
        ) : (
          <p className="text-lg text-slate-600">You skipped every question. Try answering a few next time!</p>
        )}
      </div>

      {(best || weakest) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {best && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4">
              <p className="mb-1 text-xs font-semibold text-green-700">💪 BEST ANSWER · {best.feedback.score}/10</p>
              <p className="text-sm">{best.question.text}</p>
            </div>
          )}
          {weakest && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="mb-1 text-xs font-semibold text-amber-700">🎯 WORK ON THIS · {weakest.feedback.score}/10</p>
              <p className="text-sm">{weakest.question.text}</p>
            </div>
          )}
        </div>
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold">All questions</h3>
        <ul className="divide-y divide-slate-100">
          {results.map((r) => (
            <li key={r.question.id} className="flex items-start justify-between gap-3 py-2 text-sm">
              <span>
                {r.question.category === "Follow-up" && <span className="text-brand">↳ </span>}
                {r.question.text}
              </span>
              <span className={`shrink-0 font-bold ${scoreColor(r.feedback.score)}`}>
                {r.feedback.score}/10
              </span>
            </li>
          ))}
          {skipped.map((q) => (
            <li key={q.id} className="flex items-start justify-between gap-3 py-2 text-sm text-slate-400">
              <span>{q.text}</span>
              <span className="shrink-0">Skipped</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {weakQuestions.length > 0 && (
          <button
            onClick={practiseWeak}
            className="rounded-lg bg-brand px-4 py-2.5 font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Practise {weakQuestions.length} weak one{weakQuestions.length === 1 ? "" : "s"} again
          </button>
        )}
        <button
          onClick={onNewSession}
          className="rounded-lg border border-slate-200 px-4 py-2.5 font-semibold transition-colors hover:border-brand"
        >
          New session
        </button>
        <button
          onClick={onViewHistory}
          className="rounded-lg border border-slate-200 px-4 py-2.5 font-semibold transition-colors hover:border-brand"
        >
          View my answers
        </button>
      </div>
    </div>
  );
}