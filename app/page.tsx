"use client";

import { useState } from "react";
import SetupForm from "@/components/SetupForm";
import PracticeSession from "@/components/PracticeSession";
import type { Question } from "@/lib/types";

export default function Home() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [role, setRole] = useState("");

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">
        Mock<span className="text-brand">Mate</span>
      </h1>

      {questions.length === 0 ? (
        <SetupForm
          onStart={(qs, r) => {
            setQuestions(qs);
            setRole(r);
          }}
        />
      ) : (
        <PracticeSession
          questions={questions}
          role={role}
          onFinish={() => setQuestions([])}
        />
      )}
    </main>
  );
}