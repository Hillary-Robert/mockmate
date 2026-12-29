"use client";

import { useState } from "react";
import { clearHistory, getHistory, type SavedAnswer } from "@/lib/storage";
import FeedbackCard from "./FeedbackCard";

export default function History() {
  // Read saved answers once when this tab opens
  const [items, setItems] = useState<SavedAnswer[]>(() => getHistory());
  const [confirming, setConfirming] = useState(false);

  function handleClear() {
    if (!confirming) return setConfirming(true);
    clearHistory();
    setItems([]);
    setConfirming(false);
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 p-6 text-center text-slate-500 motion-safe:animate-fade-in">
        No saved answers yet. Practise a question and get feedback to see it here.
      </div>
    );
  }

  return (
    <div className="space-y-4 motion-safe:animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">My answers ({items.length})</h2>
        <button
          onClick={handleClear}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold text-red-600 transition-colors hover:border-red-600"
        >
          {confirming ? "Tap again to confirm" : "Clear all"}
        </button>
      </div>

      {items.map((item) => (
        <details key={item.id} className="group rounded-2xl border border-slate-200 p-4 sm:p-5">
          <summary className="cursor-pointer list-none">
            <div className="mb-1 flex justify-between text-xs text-slate-500">
              <span>{item.role} · {item.category}</span>
              <span>{new Date(item.date).toLocaleDateString()}</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium">{item.question}</p>
              {item.feedback && (
                <span className="shrink-0 text-lg font-bold text-brand">
                  {item.feedback.score}/10
                </span>
              )}
            </div>
          </summary>

          <div className="mt-4 space-y-4">
            <div>
              <h3 className="mb-1 text-sm font-semibold">Your answer</h3>
              <p className="whitespace-pre-wrap text-sm text-slate-700">{item.answer}</p>
            </div>
            {item.feedback && <FeedbackCard feedback={item.feedback} answer={item.answer} />}
          </div>
        </details>
      ))}
    </div>
  );
}