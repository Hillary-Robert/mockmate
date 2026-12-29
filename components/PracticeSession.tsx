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
  if (words < 40) return { text: "A bit short, so add an example", color: "text-pen" };
  if (words <= 300) return { text: "Good length", color: "text-ink" };
  return { text: "Quite long, so try to tighten it", color: "text-pen" };
}

function MicIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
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
  const doneCount = index + (feedback ? 1 : 0);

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
    <div className="pt-12">
      {/* Progress and timer */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-[15px] font-semibold">
            Question {index + 1} of {questions.length}
            {followUp && <span className="font-normal text-graphite">, follow-up</span>}
          </span>
          <div aria-hidden="true" className="flex gap-1.5">
            {questions.map((q, i) => (
              <span key={q.id} className={`h-1 w-7 ${i < doneCount ? "bg-ink" : "bg-rule"}`} />
            ))}
          </div>
        </div>
        <span className={`text-[15px] tabular-nums ${overTime ? "font-semibold text-pen" : "text-graphite"}`}>
          {feedback ? `Answered in ${formatTime(seconds)}` : formatTime(seconds)}
        </span>
      </div>

      {/* Question */}
      <p className="mb-2 text-sm text-graphite">{current.category}</p>
      <h1 className="mb-3 max-w-[26ch] font-serif text-[30px] leading-tight font-semibold tracking-tight sm:text-[38px]">
        {current.text}
      </h1>
      {current.tip && !feedback && (
        <p className="mb-8 max-w-[60ch] text-[15px] text-graphite">{current.tip}</p>
      )}
      {(!current.tip || feedback) && <div className="mb-8" />}

      {!feedback ? (
        <>
          {/* Answer sheet */}
          <div className="relative border-t-[1.5px] border-b border-ink border-b-rule">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={7}
              aria-label="Your answer"
              placeholder={
                speech.supported
                  ? "Type your answer, or use the microphone and speak"
                  : "Type your answer as you'd say it in the interview"
              }
              className="ruled block w-full resize-y border-0 bg-transparent py-0 pr-16 font-serif text-[19px] text-ink placeholder:text-graphite/70 focus:outline-none"
            />
            {speech.supported && (
              <button
                type="button"
                onClick={speech.listening ? speech.stop : speech.start}
                aria-label={speech.listening ? "Stop recording" : "Answer by speaking"}
                className={`absolute top-2 right-0 flex size-11 items-center justify-center rounded-full border ${
                  speech.listening
                    ? "border-pen bg-pen text-white"
                    : "border-rule bg-white text-ink hover:border-ink"
                }`}
              >
                <MicIcon />
              </button>
            )}
          </div>

          {/* Helpers under the sheet */}
          <div className="mt-2.5 flex flex-wrap justify-between gap-2 text-sm text-graphite">
            <span>
              {speech.listening ? (
                <span className="text-pen">
                  Listening{speech.interim && <span className="italic text-graphite">: {speech.interim}</span>}
                </span>
              ) : (
                <>
                  {wordCount} word{wordCount === 1 ? "" : "s"}
                  {hint.text && <span className={hint.color}>, {hint.text.toLowerCase()}</span>}
                </>
              )}
            </span>
            <span className="hidden sm:inline">⌘ or Ctrl + Enter to get feedback</span>
          </div>
          {overTime && (
            <p className="mt-1 text-sm text-pen">
              Over 2 minutes. Spoken answers work best at 1 to 2 minutes.
            </p>
          )}
          {speech.error && <p className="mt-1 text-sm text-pen">{speech.error}</p>}

          {loading === "feedback" && (
            <div className="mt-6">
              <LoadingMessage
                messages={[
                  "Reading your answer...",
                  "Checking the STAR structure...",
                  "Writing notes in the margin...",
                  "Writing a stronger version...",
                ]}
              />
            </div>
          )}
          {error && <p className="mt-4 text-sm text-pen">{error}</p>}

          <div className="mt-8 flex flex-wrap gap-3.5">
            <button
              onClick={handleFeedback}
              disabled={!canSubmit}
              className="min-h-[50px] rounded-[3px] bg-ink px-7 font-semibold text-white hover:bg-[#2a3d63] disabled:opacity-40"
            >
              {loading === "feedback" ? "Marking your answer..." : "Get feedback"}
            </button>
            <button
              onClick={handleNext}
              disabled={loading !== null}
              className="min-h-[50px] rounded-[3px] border-[1.5px] border-ink bg-white px-6 font-semibold text-ink hover:bg-rule/40 disabled:opacity-40"
            >
              {isLast ? "Skip and finish" : "Skip"}
            </button>
          </div>
        </>
      ) : (
        <>
          <FeedbackCard feedback={feedback} answer={answer} />

          {error && <p className="mt-4 text-sm text-pen">{error}</p>}

          <div className="mt-10 flex flex-wrap gap-3.5">
            <button
              onClick={handleFollowUp}
              disabled={loading !== null}
              className="min-h-[50px] rounded-[3px] border-[1.5px] border-ink bg-white px-6 font-semibold text-ink hover:bg-rule/40 disabled:opacity-40"
            >
              {loading === "followup" ? "Thinking of one..." : "Ask me a follow-up"}
            </button>
            <button
              onClick={handleNext}
              disabled={loading !== null}
              className="min-h-[50px] rounded-[3px] bg-ink px-7 font-semibold text-white hover:bg-[#2a3d63] disabled:opacity-40"
            >
              {isLast ? "Finish" : "Next question"}
            </button>
          </div>
          {loading === "followup" && (
            <div className="mt-5">
              <LoadingMessage messages={["Thinking of a follow-up...", "Digging a bit deeper..."]} />
            </div>
          )}
        </>
      )}
    </div>
  );
}