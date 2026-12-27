"use client";

import { useState } from "react";
import Hero from "@/components/Hero";
import SetupForm from "@/components/SetupForm";
import PracticeSession from "@/components/PracticeSession";
import SessionSummary from "@/components/SessionSummary";
import History from "@/components/History";
import Settings from "@/components/Settings";
import type { Question, SessionResult } from "@/lib/types";

type Tab = "practice" | "history" | "settings";

const TABS: { id: Tab; label: string }[] = [
  { id: "practice", label: "Practice" },
  { id: "history", label: "My answers" },
  { id: "settings", label: "Settings" },
];

export default function Home() {
  const [tab, setTab] = useState<Tab>("practice");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [role, setRole] = useState("");
  const [results, setResults] = useState<SessionResult[] | null>(null);

  function startSession(qs: Question[], r: string) {
    setQuestions(qs);
    setRole(r);
    setResults(null);
  }

  function resetSession() {
    setQuestions([]);
    setResults(null);
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">
          Mock<span className="text-brand">Mate</span>
        </h1>
        <nav className="flex w-full gap-1 rounded-full border border-slate-200 p-1 sm:w-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 rounded-full px-4 py-1.5 text-sm font-medium transition-colors sm:flex-none ${
                tab === t.id ? "bg-brand text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Hidden (not removed) so the session survives switching tabs */}
      <div className={tab === "practice" ? "" : "hidden"}>
        {results ? (
          <SessionSummary
            questions={questions}
            results={results}
            onPractiseAgain={(qs) => startSession(qs, role)}
            onNewSession={resetSession}
            onViewHistory={() => {
              resetSession();
              setTab("history");
            }}
          />
        ) : questions.length === 0 ? (
          <>
            <Hero />
            <SetupForm onStart={startSession} />
          </>
        ) : (
          <PracticeSession questions={questions} role={role} onFinish={setResults} />
        )}
      </div>

      {tab === "history" && <History />}
      {tab === "settings" && <Settings />}
    </main>
  );
}