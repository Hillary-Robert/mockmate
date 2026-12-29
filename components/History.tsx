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
      <div className="pt-12">
        <h1 className="mb-3 font-serif text-[32px] font-semibold">My answers</h1>
        <p className="max-w-[46ch] text-body">
          Nothing here yet. Answer a question and get feedback, and it will be saved here in
          your browser.
        </p>
      </div>
    );
  }

  return (
    <div className="pt-12">
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="m-0 font-serif text-[32px] font-semibold">
          My answers <span className="font-sans text-lg font-normal text-graphite">({items.length})</span>
        </h1>
        <button
          onClick={handleClear}
          className="min-h-[44px] text-[15px] font-semibold text-pen underline underline-offset-4"
        >
          {confirming ? "Click again to delete all answers" : "Delete all answers"}
        </button>
      </div>

      <ul className="m-0 list-none border-t-[1.5px] border-ink p-0">
        {items.map((item) => (
          <li key={item.id} className="border-b border-rule">
            <details className="group">
              <summary className="flex cursor-pointer list-none items-baseline justify-between gap-5 py-5 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  <span className="mb-1 block text-sm text-graphite">
                    {item.role}, {item.category.toLowerCase()},{" "}
                    {new Date(item.date).toLocaleDateString()}
                  </span>
                  <span className="font-serif text-lg leading-snug group-open:font-semibold">
                    {item.question}
                  </span>
                </span>
                {item.feedback && (
                  <span
                    aria-label={`Score ${item.feedback.score} out of 10`}
                    className="shrink-0 font-hand text-[30px] leading-none font-bold text-pen"
                  >
                    {item.feedback.score}
                  </span>
                )}
              </summary>

              <div className="pb-10">
                {item.feedback ? (
                  <FeedbackCard feedback={item.feedback} answer={item.answer} />
                ) : (
                  <p className="font-serif text-[17px] whitespace-pre-wrap">{item.answer}</p>
                )}
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}