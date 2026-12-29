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
    <div className="mx-auto max-w-[1160px] px-5 sm:px-10">
      <header className="flex flex-wrap items-baseline justify-between gap-4 border-b border-rule pt-7 pb-0">
        <button
          onClick={() => {
            resetSession();
            setTab("practice");
          }}
          className="pb-5 font-serif text-[28px] font-semibold tracking-tight text-ink"
        >
          MockMate
        </button>

        <nav aria-label="Main" className="flex gap-7 text-[15px] font-medium">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                aria-current={active ? "page" : undefined}
                className={`-mb-px border-b-2 pb-5 ${
                  active
                    ? "border-ink text-ink"
                    : "border-transparent text-graphite hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="pb-24">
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

      <footer className="flex flex-wrap justify-between gap-3 border-t border-rule py-6 text-sm text-graphite">
        <span>Built by Hillary Robert</span>
        <a href="https://github.com/Hillary-Robert/mockmate" className="underline hover:text-ink">
          Code on GitHub
        </a>
      </footer>
    </div>
  );
}