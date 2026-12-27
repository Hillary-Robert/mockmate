"use client";

import { useEffect, useState } from "react";
import { getFeedback, getFollowUp } from "@/lib/api";
import { saveAnswer } from "@/lib/storage";
import type { Feedback, Question, SessionResult } from "@/lib/types";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import FeedbackCard from "./FeedbackCard";
import LoadingMessage from "./LoadingMessage";

type Props = {
  questions: Question[];
  role: string;
  onFinish: (results: SessionResult[]) => void;
};

const TIME_HINT_SECONDS = 120;

function formatTime(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function lengthHint(words: number) {
  if (words === 0) return { text: "", color: "" };
  if (words < 40) return { text: "A bit short, so add an example", color: "text-amber-600" };
  if (words <= 300) return { text: "Good length", color: "text-green-600" };
  return { text: "Quite long, so try to tighten it", color: "text-amber-600" };
}

export default function PracticeSession({ questions, role, onFinish }: Props) {
  const [index, setIndex] = useState(0);
  const [followUp, setFollowUp] = useState<Question | null>(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [loading, setLoading] = useState<"feedback" | "followup" | null>(null);
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [results, setResults] = useState<SessionResult[]>([]);

  // Spoken sentences are added to the end of the answer
  const speech = useSpeechRecognition((text) =>
    setAnswer((a) => (a.trim() ? `${a.trimEnd()} ${text.trim()}` : text.trim()))
  );

  // The question on screen: a follow-up if there is one, otherwise the main question
  const current = followUp ?? questions[index];
  const isLast = index === questions.length - 1;
  // Counts the current question as done once feedback is shown
  const progress = ((index + (feedback ? 1 : 0)) / questions.length) * 100;

  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const hint = lengthHint(wordCount);
  const overTime = seconds >= TIME_HINT_SECONDS && !feedback;
  const canSubmit = answer.trim().length > 0 && loading === null && !feedback;

  // Timer runs until feedback is shown
  useEffect(() => {
    if (feedback) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [feedback]);

  function resetForQuestion() {
    speech.stop();
    setAnswer("");
    setFeedback(null);
    setError("");
    setSeconds(0);
  }

  async function handleFeedback() {
    if (!canSubmit) return;
    speech.stop();
    setError("");
    setLoading("feedback");
    try {
      const result = await getFeedback({ role, question: current.text, answer });
      setFeedback(result);
      setResults((r) => [...r, { question: current, feedback: result }]);
      saveAnswer({
        id: current.id,
        date: new Date().toISOString(),
        role,
        question: current.text,
        category: current.category,
        answer,
        feedback: result,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(null);
    }
  }

  // ⌘+Enter (Mac) or Ctrl+Enter (Windows) submits the answer
  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleFeedback();
    }
  }

  async function handleFollowUp() {
    setError("");
    setLoading("followup");
    try {
      const { followUp: text } = await getFollowUp({ role, question: current.text, answer });
      setFollowUp({ id: crypto.randomUUID(), text, category: "Follow-up", tip: "" });
      resetForQuestion();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(null);
    }
  }

  function handleNext() {
    if (loading !== null) return;
    if (isLast) {
      speech.stop();
      return onFinish(results);
    }
    setIndex((i) => i + 1);
    setFollowUp(null);
    resetForQuestion();
  }

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 p-5 sm:p-6">
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-slate-500">
          <span>
            Question {index + 1} of {questions.length}
            {followUp && <span className="text-brand"> · follow-up</span>}
          </span>
          <span className={`tabular-nums ${overTime ? "font-semibold text-amber-600" : ""}`}>
            ⏱ {formatTime(seconds)}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-brand transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* key makes the fade-in replay for every new question */}
      <div key={current.id} className="motion-safe:animate-fade-in">
        <span className="mb-2 inline-block rounded-full bg-brand/10 px-3 py-0.5 text-xs font-semibold text-brand">
          {current.category}
        </span>
        <h2 className="text-xl font-semibold">{current.text}</h2>
        {current.tip && <p className="mt-2 text-sm text-slate-500">💡 {current.tip}</p>}
      </div>

      <div className="space-y-1.5">
        <div className="relative">
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={8}
            disabled={!!feedback}
            placeholder={
              speech.supported
                ? "Type your answer, or tap the mic and speak..."
                : "Type your answer as you'd say it in the interview..."
            }
            className={`w-full rounded-lg border px-3 py-2 pr-14 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:bg-slate-50 ${
              speech.listening ? "border-red-400 ring-2 ring-red-100" : "border-slate-200"
            }`}
          />
          {speech.supported && !feedback && (
            <button
              type="button"
              onClick={speech.listening ? speech.stop : speech.start}
              aria-label={speech.listening ? "Stop recording" : "Start recording"}
              className={`absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full text-lg transition-colors ${
                speech.listening
                  ? "animate-pulse bg-red-500 text-white"
                  : "bg-slate-100 hover:bg-brand/10"
              }`}
            >
              {speech.listening ? "■" : "🎤"}
            </button>
          )}
        </div>

        {speech.listening && (
          <p className="text-xs text-red-600">
            ● Listening...{" "}
            {speech.interim && <span className="italic text-slate-400">{speech.interim}</span>}
          </p>
        )}
        {speech.error && <p className="text-xs text-red-600">{speech.error}</p>}

        <div className="flex justify-between text-xs text-slate-500">
          <span>
            {wordCount} word{wordCount === 1 ? "" : "s"}
            {hint.text && <span className={hint.color}> · {hint.text}</span>}
          </span>
          {!feedback && <span className="hidden sm:inline">⌘/Ctrl + Enter to submit</span>}
        </div>
        {overTime && (
          <p className="text-xs text-amber-600">
            ⏰ Over 2 minutes. Spoken interview answers work best at 1–2 minutes.
          </p>
        )}
      </div>

      {loading === "feedback" && (
        <LoadingMessage
          messages={[
            "Reading your answer...",
            "Checking the STAR structure...",
            "Finding your strengths...",
            "Writing a stronger version...",
          ]}
        />
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {!feedback ? (
        <div className="flex gap-2">
          <button
            onClick={handleFeedback}
            disabled={!canSubmit}
            className="flex-1 rounded-lg bg-brand px-4 py-2.5 font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50 sm:flex-none"
          >
            {loading === "feedback" ? "Thinking..." : "Get feedback"}
          </button>
          <button
            onClick={handleNext}
            disabled={loading !== null}
            className="rounded-lg border border-slate-200 px-4 py-2.5 font-semibold transition-colors hover:border-brand disabled:opacity-50"
          >
            {isLast ? "Skip & finish" : "Skip"}
          </button>
        </div>
      ) : (
        <>
          <FeedbackCard feedback={feedback} />
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <button
              onClick={handleFollowUp}
              disabled={loading !== null}
              className="rounded-lg border border-slate-200 px-4 py-2.5 font-semibold transition-colors hover:border-brand disabled:opacity-50"
            >
              {loading === "followup" ? "Thinking..." : "Ask me a follow-up"}
            </button>
            <button
              onClick={handleNext}
              disabled={loading !== null}
              className="rounded-lg bg-brand px-4 py-2.5 font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
            >
              {isLast ? "Finish" : "Next question"}
            </button>
          </div>
          {loading === "followup" && (
            <LoadingMessage
              messages={["Thinking of a follow-up...", "Digging a bit deeper..."]}
            />
          )}
        </>
      )}
    </div>
  );
}