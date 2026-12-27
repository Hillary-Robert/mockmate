import type { Feedback } from "@/lib/types";

export function scoreColor(score: number) {
  if (score >= 8) return "text-green-600";
  if (score >= 5) return "text-amber-600";
  return "text-red-600";
}

export default function FeedbackCard({ feedback }: { feedback: Feedback }) {
  const starParts = ["situation", "task", "action", "result"] as const;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 motion-safe:animate-fade-in">
      <div className="flex items-baseline gap-3">
        <span className={`text-4xl font-bold ${scoreColor(feedback.score)}`}>
          {feedback.score}/10
        </span>
        <p className="text-sm text-slate-600">{feedback.summary}</p>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold">STAR structure</h3>
        <div className="flex flex-wrap gap-2">
          {starParts.map((part) => (
            <span
              key={part}
              className={`rounded-full border px-3 py-1 text-xs capitalize ${
                feedback.star[part]
                  ? "border-green-600 text-green-700"
                  : "border-slate-300 text-slate-400 line-through"
              }`}
            >
              {part}
            </span>
          ))}
        </div>
      </div>

      {feedback.strengths.length > 0 && (
        <div>
          <h3 className="mb-1 text-sm font-semibold">✅ Strengths</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      )}

      {feedback.improvements.length > 0 && (
        <div>
          <h3 className="mb-1 text-sm font-semibold">🔧 To improve</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {feedback.improvements.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      )}

      {feedback.improvedAnswer && (
        <div>
          <h3 className="mb-1 text-sm font-semibold">✨ Stronger version</h3>
          <p className="whitespace-pre-wrap rounded-lg bg-white p-3 text-sm">
            {feedback.improvedAnswer}
          </p>
        </div>
      )}
    </div>
  );
}