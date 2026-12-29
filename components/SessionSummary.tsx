import type { Question, SessionResult } from "@/lib/types";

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
    <div className="pt-12">
      <p className="mb-2 text-sm text-graphite">Round finished</p>
      <h1 className="mb-10 font-serif text-[30px] leading-tight font-semibold tracking-tight sm:text-[38px]">
        {average !== null ? "Here's how the round went." : "You skipped every question."}
      </h1>

      {average !== null && (
        <section className="flex flex-wrap items-center gap-7 border-t-[1.5px] border-b border-ink border-b-rule py-10">
          <div
            aria-label={`Average score ${average} out of 10`}
            className="flex size-[108px] shrink-0 -rotate-[5deg] items-baseline justify-center rounded-[50%_45%_52%_47%] border-[3px] border-pen pt-[18px] font-hand text-pen"
          >
            <span className="text-[56px] leading-none font-bold">{average}</span>
            <span className="text-[24px] font-medium">/10</span>
          </div>
          <p className="m-0 font-serif text-[22px] leading-snug font-semibold">
            Average across {results.length} answer{results.length === 1 ? "" : "s"}
            {skipped.length > 0 && (
              <span className="block font-sans text-[15px] font-normal text-graphite">
                {skipped.length} skipped
              </span>
            )}
          </p>
        </section>
      )}

      {(best || weakest) && (
        <section className="flex flex-wrap gap-12 border-b border-rule py-10">
          {best && (
            <div className="min-w-0 flex-[1_1_300px]">
              <h2 className="mb-2 font-semibold">Your strongest answer, {best.feedback.score}/10</h2>
              <p className="m-0 font-serif text-lg leading-snug">{best.question.text}</p>
            </div>
          )}
          {weakest && (
            <div className="min-w-0 flex-[1_1_300px]">
              <h2 className="mb-2 font-semibold text-pen">
                Work on this one, {weakest.feedback.score}/10
              </h2>
              <p className="m-0 font-serif text-lg leading-snug">{weakest.question.text}</p>
            </div>
          )}
        </section>
      )}

      <section className="py-10">
        <h2 className="mb-3 font-semibold">All questions</h2>
        <ul className="m-0 list-none divide-y divide-rule border-y border-rule p-0">
          {results.map((r) => (
            <li key={r.question.id} className="flex items-baseline justify-between gap-5 py-3.5">
              <span className="font-serif text-[17px] leading-snug">
                {r.question.category === "Follow-up" && (
                  <span className="mr-1.5 font-sans text-sm text-graphite">Follow-up:</span>
                )}
                {r.question.text}
              </span>
              <span className="shrink-0 font-hand text-[26px] leading-none font-bold text-pen">
                {r.feedback.score}
              </span>
            </li>
          ))}
          {skipped.map((q) => (
            <li key={q.id} className="flex items-baseline justify-between gap-5 py-3.5 text-graphite">
              <span className="font-serif text-[17px] leading-snug">{q.text}</span>
              <span className="shrink-0 text-sm">Skipped</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3.5">
        {weakQuestions.length > 0 && (
          <button
            onClick={practiseWeak}
            className="min-h-[50px] rounded-[3px] bg-ink px-7 font-semibold text-white hover:bg-[#2a3d63]"
          >
            Practise the {weakQuestions.length} weaker one{weakQuestions.length === 1 ? "" : "s"} again
          </button>
        )}
        <button
          onClick={onNewSession}
          className="min-h-[50px] rounded-[3px] border-[1.5px] border-ink bg-white px-6 font-semibold text-ink hover:bg-rule/40"
        >
          New round
        </button>
        <button
          onClick={onViewHistory}
          className="min-h-[50px] px-2 font-semibold text-ink underline underline-offset-4 hover:text-pen"
        >
          See all my answers
        </button>
      </div>
    </div>
  );
}