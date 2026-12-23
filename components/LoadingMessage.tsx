"use client";

import { useEffect, useState } from "react";

type Props = {
  messages: string[];
};

export default function LoadingMessage({ messages }: Props) {
  const [i, setI] = useState(0);

  // Show the next message every 2.5 seconds, stopping on the last one
  useEffect(() => {
    const id = setInterval(() => {
      setI((n) => Math.min(n + 1, messages.length - 1));
    }, 2500);
    return () => clearInterval(id);
  }, [messages.length]);

  return (
    <div className="flex items-center gap-3 rounded-lg bg-brand/5 px-4 py-3 text-sm text-slate-600">
      <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      <span key={i} className="animate-pulse">{messages[i]}</span>
    </div>
  );
}