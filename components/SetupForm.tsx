"use client";

import { useState } from "react";
import { generateQuestions } from "@/lib/api";
import type { InterviewType, Question } from "@/lib/types";
import LoadingMessage from "./LoadingMessage";

type Props = {
  onStart: (questions: Question[], role: string) => void;
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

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
      const { questions } = await generateQuestions({
        role,
        jobPosting,
        interviewType,
        count,
      });
      onStart(questions, role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-slate-200 p-6"
    >
      <h2 className="text-xl font-semibold">Set up your practice</h2>

      <div>
        <label htmlFor="role" className="mb-1 block text-sm font-medium">
          Role
        </label>
        <input
          id="role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="e.g. Junior Frontend Developer"
          className={inputClass}
          required
        />
      </div>

      <div>
        <label htmlFor="jobPosting" className="mb-1 block text-sm font-medium">
          Job posting{" "}
          <span className="font-normal text-slate-500">
            (optional, gives better questions)
          </span>
        </label>
        <textarea
          id="jobPosting"
          value={jobPosting}
          onChange={(e) => setJobPosting(e.target.value)}
          rows={6}
          placeholder="Paste the job ad here..."
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="type" className="mb-1 block text-sm font-medium">
            Interview type
          </label>
          <select
            id="type"
            value={interviewType}
            onChange={(e) => setInterviewType(e.target.value as InterviewType)}
            className={inputClass}
          >
            <option value="mixed">Mixed</option>
            <option value="behavioural">Behavioural</option>
            <option value="technical">Technical</option>
            <option value="motivation">Motivation & culture fit</option>
          </select>
        </div>
        <div>
          <label htmlFor="count" className="mb-1 block text-sm font-medium">
            Questions
          </label>
          <select
            id="count"
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className={inputClass}
          >
            {[3, 5, 8].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-brand px-4 py-2.5 font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
      >
        {loading ? "Generating questions..." : "Generate questions"}
      </button>

      {loading && (
        <LoadingMessage
          messages={[
            "Reading the role...",
            "Analysing the job posting...",
            "Thinking like a hiring manager...",
            "Writing your questions...",
            "Almost there...",
          ]}
        />
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
