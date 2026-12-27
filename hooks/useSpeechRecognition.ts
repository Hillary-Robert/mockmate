"use client";

import { useEffect, useRef, useState } from "react";


type SpeechResult = { isFinal: boolean; 0: { transcript: string } };
type SpeechResultEvent = { resultIndex: number; results: ArrayLike<SpeechResult> };
type SpeechErrorEvent = { error: string };

type Recognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechResultEvent) => void) | null;
  onerror: ((e: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
};

type RecognitionConstructor = new () => Recognition;

function getRecognition(): RecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function useSpeechRecognition(onText: (text: string) => void) {
  const [supported] = useState(() => getRecognition() !== null);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");
  const recRef = useRef<Recognition | null>(null);
  const onTextRef = useRef(onText);

  // Always call the latest onText, without restarting the mic
  useEffect(() => {
    onTextRef.current = onText;
  });

  // Stop the mic if the component disappears
  useEffect(() => () => recRef.current?.stop(), []);

  function start() {
    const SpeechRecognition = getRecognition();
    if (!SpeechRecognition || listening) return;

    const rec = new SpeechRecognition();
    rec.continuous = true; // keep listening through pauses
    rec.interimResults = true; // show words as you speak
    rec.lang = "en-US";

    rec.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        if (result.isFinal) onTextRef.current(result[0].transcript);
        else live += result[0].transcript;
      }
      setInterim(live);
    };

    rec.onerror = (e) => {
      if (e.error === "not-allowed") {
        setError("Microphone access was blocked. Allow it in your browser settings.");
      } else if (e.error !== "no-speech" && e.error !== "aborted") {
        setError("Voice input stopped unexpectedly. Try again.");
      }
    };

    rec.onend = () => {
      setListening(false);
      setInterim("");
    };

    setError("");
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  function stop() {
    recRef.current?.stop();
  }

  return { supported, listening, interim, error, start, stop };
}