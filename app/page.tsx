"use client";

import { useState } from "react";
import SetupForm from "@/components/SetupForm";
import PracticeSession from "@/components/PracticeSession";
import History from "@/components/History";
import Settings from "@/components/Settings";
import type { Question } from "@/lib/types";
import Hero from "@/components/Hero";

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

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">
          Mock<span className="text-brand">Mate</span>
        </h1>
        <nav className="flex gap-1 rounded-full border border-slate-200 p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                tab === t.id ? "bg-brand text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

           {/* Hidden (not removed) so session survives switching tabs */}
      <div className={tab === "practice" ? "" : "hidden"}>
        {questions.length === 0 ? (
          <>
            <Hero />
            <SetupForm
              onStart={(qs, r) => {
                setQuestions(qs);
                setRole(r);
              }}
            />
          </>
        ) : (
          <PracticeSession
            questions={questions}
            role={role}
            onFinish={() => {
              setQuestions([]);
              setTab("history");
            }}
          />
        )}
      </div>

      {tab === "history" && <History />}
      {tab === "settings" && <Settings />}
    </main>
  );
}