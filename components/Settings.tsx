"use client";

import { useState } from "react";
import { getOwnKey, removeOwnKey, setOwnKey } from "@/lib/storage";

export default function Settings() {
  const [key, setKey] = useState(() => getOwnKey());
  const [hasKey, setHasKey] = useState(() => !!getOwnKey());
  const [status, setStatus] = useState("");

  function handleSave() {
    if (!key.trim().startsWith("gsk_")) {
      setStatus("That isn't a Groq key. Groq keys start with gsk_.");
      return;
    }
    setOwnKey(key);
    setHasKey(true);
    setStatus("Key saved. MockMate now uses your key.");
  }

  function handleRemove() {
    removeOwnKey();
    setKey("");
    setHasKey(false);
    setStatus("Key removed. MockMate uses the shared free server again.");
  }

  return (
    <div className="max-w-[640px] pt-12">
      <h1 className="mb-3 font-serif text-[32px] font-semibold">Settings</h1>
      <p className="mb-10 leading-relaxed text-body">
        MockMate runs on a shared free AI server. If it&apos;s busy, you can use your own free
        Groq key from{" "}
        <a href="https://console.groq.com" target="_blank" rel="noreferrer" className="underline underline-offset-2">
          console.groq.com
        </a>
        . It&apos;s stored only in this browser.
      </p>

      <label htmlFor="ownKey" className="mb-2 block text-[15px] font-semibold">
        Your Groq API key
        {hasKey && <span className="ml-2 font-normal text-graphite">(saved)</span>}
      </label>
      <input
        id="ownKey"
        type="password"
        value={key}
        onChange={(e) => setKey(e.target.value)}
        placeholder="gsk_..."
        className="mb-8 w-full rounded-none border-0 border-b-[1.5px] border-ink bg-transparent pt-2 pb-2.5 font-mono text-lg text-ink placeholder:text-graphite/70 focus:border-pen focus:outline-none"
      />

      <div className="flex flex-wrap items-center gap-3.5">
        <button
          onClick={handleSave}
          className="min-h-[50px] rounded-[3px] bg-ink px-7 font-semibold text-white hover:bg-[#2a3d63]"
        >
          Save key
        </button>
        {hasKey && (
          <button
            onClick={handleRemove}
            className="min-h-[50px] rounded-[3px] border-[1.5px] border-ink bg-white px-6 font-semibold text-ink hover:bg-rule/40"
          >
            Remove key
          </button>
        )}
      </div>

      {status && (
        <p role="status" className="mt-5 text-[15px] text-body">
          {status}
        </p>
      )}
    </div>
  );
}