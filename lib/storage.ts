import type { Feedback } from "./types";

export type SavedAnswer = {
  id: string;
  date: string;
  role: string;
  question: string;
  category: string;
  answer: string;
  feedback?: Feedback;
};

const HISTORY_KEY = "mockmate-history";
const OWN_KEY = "mockmate-groq-key";

// localStorage only exists in the browser, not on the server
const isBrowser = () => typeof window !== "undefined";

export function getHistory(): SavedAnswer[] {
  if (!isBrowser()) return [];
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveAnswer(item: SavedAnswer) {
  const history = getHistory().filter((h) => h.id !== item.id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify([item, ...history]));
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
}

export function getOwnKey(): string {
  return isBrowser() ? localStorage.getItem(OWN_KEY) || "" : "";
}

export function setOwnKey(key: string) {
  localStorage.setItem(OWN_KEY, key.trim());
}

export function removeOwnKey() {
  localStorage.removeItem(OWN_KEY);
}