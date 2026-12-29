"use client";

import { useState } from "react";
import { generateQuestions } from "@/lib/api";
import type { InterviewType, Question } from "@/lib/types";
import LoadingMessage from "./LoadingMessage";

type Props = {
  onStart: (questions: Question[], role: string) => void;
};

const TYPES: { id: InterviewType; label: string }[] = [
  { id: "mixed", label: "Mixed" },
  { id: "behavioural", label: "Behavioural" },
  { id: "technical", label: "Technical" },
  { id: "motivation", label: "Motivation" },
];

export default function SetupForm({ onStart }: Props) {
  const [role, setRole] = useState("");
  const [jobPosting, setJobPosting] = useState("");
  const [interviewType, setInterviewType] = useState<InterviewType>("mixed");
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { questions } = await generateQuestions({ role, jobPosting, interviewType, count });
      onStart(questions, role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="setup" className="flex scroll-mt-6 flex-wrap gap-14 py-14 sm:py-[72px]">
      <div className="min-w-0 flex-[1_1_260px]">
        <h2 className="mb-4 font-serif text-[32px] leading-tight font-semibold">
          Set up a practice round
        </h2>
        <p className="mb-3 max-w-[34ch] leading-relaxed text-body">
          The more of the job ad you paste, the closer the questions get to the real interview.
        </p>
        <p className="max-w-[34ch] text-[15px] leading-relaxed text-graphite">
          Each round takes about ten minutes for five questions.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex min-w-0 flex-[2_1_520px] flex-col gap-8">
        <div>
          <label htmlFor="role" className="mb-2 block text-[15px] font-semibold">
            Role you&apos;re interviewing for
          </label>
          <input
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Junior Frontend Developer"
            required
            className="w-full rounded-none border-0 border-b-[1.5px] border-ink bg-transparent pt-2 pb-2.5 font-serif text-xl text-ink placeholder:text-graphite/70 focus:border-pen focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="jobPosting" className="mb-1 block text-[15px] font-semibold">
            Job ad
          </label>
          <p className="mb-2.5 text-sm text-graphite">
            Optional. Paste the whole thing, requirements included.
          </p>
          <textarea
            id="jobPosting"
            value={jobPosting}
            onChange={(e) => setJobPosting(e.target.value)}
            rows={6}
            placeholder="Paste the job ad here"
            className="ruled w-full resize-y rounded-[2px] border border-rule px-4 py-0 font-serif text-[17px] text-ink placeholder:text-graphite/70"
          />
        </div>

        <div className="flex flex-wrap gap-8">
          <fieldset className="m-0 min-w-0 flex-[2_1_320px] border-0 p-0">
            <legend className="mb-3 p-0 text-[15px] font-semibold">Kind of interview</legend>
            <div className="flex flex-wrap rounded-[2px] border border-rule">
              {TYPES.map((t, i) => {
                const selected = interviewType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setInterviewType(t.id)}
                    className={`min-h-[46px] flex-auto px-4 text-[15px] ${
                      i > 0 ? "border-l border-rule" : ""
                    } ${selected ? "bg-ink font-semibold text-white" : "bg-white text-ink hover:bg-rule/40"}`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="min-w-0 flex-[1_1_140px]">
            <label htmlFor="count" className="mb-3 block text-[15px] font-semibold">
              Questions
            </label>
            <select
              id="count"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="min-h-[48px] w-full rounded-[2px] border border-rule bg-white px-3 text-[15px] text-ink"
            >
              {[3, 5, 8].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="min-h-[50px] rounded-[3px] bg-ink px-7 font-semibold text-white hover:bg-[#2a3d63] disabled:opacity-50"
          >
            {loading ? "Writing your questions..." : "Generate questions"}
          </button>
          {!loading && <span className="text-sm text-graphite">Takes about ten seconds.</span>}
        </div>

        {loading && (
          <LoadingMessage
            messages={[
              "Reading the role...",
              "Reading the job ad...",
              "Thinking like the hiring manager...",
              "Writing your questions...",
            ]}
          />
        )}

        {error && <p className="text-sm text-pen">{error}</p>}
      </form>
    </section>
  );
}