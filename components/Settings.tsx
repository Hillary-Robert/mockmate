"use client";

import { useState } from "react";
import { getOwnKey, removeOwnKey, setOwnKey } from "@/lib/storage";

export default function Settings() {
  const [key, setKey] = useState(() => getOwnKey());
  const [hasKey, setHasKey] = useState(() => !!getOwnKey());
  const [status, setStatus] = useState("");

  function handleSave() {
    if (!key.trim().startsWith("gsk_")) {
      setStatus("That doesn't look like a Groq key. It should start with gsk_.");
      return;
    }
    setOwnKey(key);
    setHasKey(true);
    setStatus("Saved. MockMate will use your key from now on.");
  }

  function handleRemove() {
    removeOwnKey();
    setKey("");
    setHasKey(false);
    setStatus("Removed. MockMate will use the shared free server.");
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 p-5 sm:p-6 motion-safe:animate-fade-in">
      <h2 className="text-xl font-semibold">Settings</h2>

      <p className="text-sm text-slate-600">
        MockMate uses a shared free AI server. If it&apos;s busy, you can use your own
        free Groq API key from{" "}
        <a href="https://console.groq.com" target="_blank" rel="noreferrer" className="text-brand underline">
          console.groq.com
        </a>
        . It&apos;s stored only in this browser.
      </p>

      <div>
        <label htmlFor="ownKey" className="mb-1 block text-sm font-medium">
          Your Groq API key {hasKey && <span className="text-green-600">(saved)</span>}
        </label>
        <input
          id="ownKey"
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="gsk_..."
          className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleSave}
          className="rounded-lg bg-brand px-4 py-2.5 font-semibold text-white transition-colors hover:bg-brand-hover"
        >
          Save
        </button>
        {hasKey && (
          <button
            onClick={handleRemove}
            className="rounded-lg border border-slate-200 px-4 py-2.5 font-semibold transition-colors hover:border-brand"
          >
            Remove key
          </button>
        )}
      </div>

      {status && <p className="text-sm text-slate-600">{status}</p>}
    </div>
  );
}