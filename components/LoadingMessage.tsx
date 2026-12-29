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
    <p role="status" className="m-0 flex items-center gap-3 text-[15px] text-graphite">
      <span
        aria-hidden="true"
        className="size-3.5 shrink-0 rounded-full border-2 border-ink border-t-transparent motion-safe:animate-spin"
      />
      {messages[i]}
    </p>
  );
}