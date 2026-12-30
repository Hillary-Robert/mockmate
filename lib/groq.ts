// Server-side helper for calling the Groq API.

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export class GroqError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

type AskOptions = {
  system: string;
  user: string;
  apiKey?: string | null;
  json?: boolean;
  temperature?: number;
};

export async function askGroq<T = unknown>({
  system,
  user,
  apiKey,
  json = true,
  temperature = 0.7,
}: AskOptions): Promise<T> {
  const key = apiKey || process.env.GROQ_API_KEY;
  if (!key) throw new GroqError("No Groq API key configured.", 500);

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      temperature,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      ...(json && { response_format: { type: "json_object" } }),
    }),
  });

  if (res.status === 429) {
    throw new GroqError(
      "The free AI quota is used up for now. Try again later or add your own key in Settings.",
      429
    );
  }
  if (!res.ok) {
    console.error("Groq error:", res.status, await res.text());
    throw new GroqError("The AI service returned an error.", res.status);
  }

  const data = await res.json();
  const content: string = data.choices?.[0]?.message?.content ?? "";
  return (json ? parseJson(content) : content) as T;
}

// Models sometimes wrap JSON in ```code fences```, so strip them first.
function parseJson(text: string): unknown {
  const cleaned = text.replace(/```(?:json)?/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new GroqError("The AI returned an unexpected format. Please try again.", 502);
  }
}