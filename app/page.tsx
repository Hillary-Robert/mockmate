"use client";

import { useState } from "react";
import SetupForm from "@/components/SetupForm";
import type { Question } from "@/lib/types";

export default function Home() {
  const [questions, setQuestions] = useState<Question[]>([]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">
        Mock<span className="text-brand">Mate</span>
      </h1>

      <SetupForm onStart={(qs) => setQuestions(qs)} />

      <ol className="mt-8 list-decimal space-y-3 pl-5">
        {questions.map((q) => (
          <li key={q.id}>
            <span className="text-xs font-semibold text-brand">{q.category}</span>
            <p>{q.text}</p>
          </li>
        ))}
      </ol>
    </main>
  );
}