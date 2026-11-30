// Server-side helper for calling the Groq API.
// Only import this from API routes, never from client components.

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export async function askGroq({ system, user, apiKey, json = true }) {
  const key = apiKey || process.env.GROQ_API_KEY;
  if (!key) {
    throw new GroqError("No Groq API key configured.", 500);
  }

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      temperature: 0.7,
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
    const detail = await res.text();
    console.error("Groq error:", res.status, detail);
    throw new GroqError("The AI service returned an error.", res.status);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content ?? "";
  return json ? parseJson(content) : content;
}

// Models sometimes wrap JSON in ```code fences```, so strip them first.
function parseJson(text) {
  const cleaned = text.replace(/```(?:json)?/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new GroqError("The AI returned an unexpected format. Please try again.", 502);
  }
}

export class GroqError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
  }
}