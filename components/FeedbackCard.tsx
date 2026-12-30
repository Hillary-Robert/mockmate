import type { Feedback } from "@/lib/types";

// Still used by the session summary until Step 6
export function scoreColor(score: number) {
  if (score >= 8) return "text-green-700";
  if (score >= 5) return "text-amber-700";
  return "text-pen";
}

const STAR_PARTS = [
  { key: "situation", label: "Situation", hint: "the context" },
  { key: "task", label: "Task", hint: "your responsibility" },
  { key: "action", label: "Action", hint: "what you did" },
  { key: "result", label: "Result", hint: "the outcome" },
] as const;

// Turns "On [which project?], I..." into text with red dashed gaps to fill in
function withGaps(text: string) {
  return text.split(/(\[[^\]]+\])/g).map((part, i) =>
    part.startsWith("[") && part.endsWith("]") ? (
      <span
        key={i}
        className="rounded-[2px] border-[1.5px] border-dashed border-pen px-1.5 text-pen"
      >
        {part.slice(1, -1)}
      </span>
    ) : (
      part
    )
  );
}

type Props = {
  feedback: Feedback;
  answer: string;
};

export default function FeedbackCard({ feedback, answer }: Props) {
  return (
    <div>
     
      <section
        aria-label="Your answer with the interviewer's notes"
        className="flex flex-wrap border-t-[1.5px] border-b border-ink border-b-rule"
      >
        <p className="ruled m-0 min-w-0 flex-[3_1_420px] border-margin py-0 pr-7 font-serif text-[19px] whitespace-pre-wrap sm:border-r">
          {answer}
        </p>
        <ul className="m-0 min-w-0 flex-[1_1_220px] list-none py-0 font-hand text-[24px] leading-9 text-pen sm:pl-6">
          {feedback.improvements.map((note, i) => (
            <li key={i}>{note}</li>
          ))}
        </ul>
      </section>

      {/* Score */}
      <section aria-label="Score" className="flex flex-wrap items-center gap-7 border-b border-rule py-10">
        <div
          aria-label={`Score ${feedback.score} out of 10`}
          className="flex size-[108px] shrink-0 -rotate-[5deg] items-baseline justify-center rounded-[50%_45%_52%_47%] border-[3px] border-pen pt-[18px] font-hand text-pen"
        >
          <span className="text-[62px] leading-none font-bold">{feedback.score}</span>
          <span className="text-[26px] font-medium">/10</span>
        </div>
                <div className="min-w-0 flex-[1_1_360px]">
          <p className="m-0 mb-1.5 max-w-[44ch] font-serif text-[22px] leading-snug font-semibold">
            {feedback.summary}
          </p>
          {feedback.capReason && (
            <p className="m-0 text-[15px] text-graphite">
              Capped at {feedback.score} because {feedback.capReason}.
            </p>
          )}
        </div>
      </section>

      {/* STAR check */}
      <section className="flex flex-wrap gap-12 border-b border-rule py-10">
        <div className="min-w-0 flex-[1_1_260px]">
          <h2 className="mb-4 font-semibold">STAR check</h2>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
            {STAR_PARTS.map((part) => {
              const covered = feedback.star[part.key];
              return (
                <li key={part.key} className="flex items-baseline gap-3.5">
                  <span
                    aria-label={covered ? "covered" : "missing"}
                    className={`w-[18px] font-hand text-[26px] leading-none ${covered ? "text-ink" : "text-pen"}`}
                  >
                    {covered ? "✓" : "✗"}
                  </span>
                  <span>
                    <strong className="font-semibold">{part.label}</strong>{" "}
                    <span className="text-graphite">{part.hint}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {feedback.strengths.length > 0 && (
          <div className="min-w-0 flex-[2_1_320px]">
            <h2 className="mb-4 font-semibold">What worked</h2>
            <ul className="m-0 flex list-disc flex-col gap-2.5 pl-5 leading-normal">
              {feedback.strengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {feedback.improvedAnswer && (
        <section aria-label="Stronger version" className="pt-10">
          <h2 className="mb-1.5 font-semibold">A stronger version, using only what you said</h2>
          <p className="mb-5 text-[15px] text-graphite">Fill in the gaps with your own details.</p>
          <p className="m-0 max-w-[64ch] font-serif text-[19px] leading-[1.75] whitespace-pre-wrap">
            {withGaps(feedback.improvedAnswer)}
          </p>
        </section>
      )}
    </div>
  );
}