import { NextResponse } from "next/server";
import { askGroq, GroqError } from "@/lib/groq";
import type { Feedback, FeedbackRequest, FollowUp } from "@/lib/types";

const FEEDBACK_PROMPT = `You are a strict, fair interview coach. Judge the candidate's answer the way a real interviewer would.
Speak directly to the candidate ("you"). Judge ONLY what they actually said. Never reward length or polished wording on its own.

Scoring rubric (most real answers land between 4 and 7):
- 1-2: off-topic, or no real answer
- 3-4: relevant but vague or generic, with no specific example
- 5-6: a real example, but missing key parts, such as what they did or how it turned out
- 7-8: a specific example with clear actions and a result
- 9-10: specific, well structured, a measurable result, and some reflection. Rare.

Return ONLY valid JSON in this exact shape:
{
  "score": 1-10,
  "summary": "one or two sentences, honest about the main weakness",
  "strengths": ["..."],
  "improvements": ["..."],
  "star": {"situation": true/false, "task": true/false, "action": true/false, "result": true/false},
  "improvedAnswer": "..."
}
Rules:
- "strengths": 0-2 items. Each must quote the candidate's own words in double quotes as evidence. If nothing is genuinely strong, return an empty list.
- "improvements": 1-3 short notes, under 8 words each, like an interviewer's margin notes (e.g. "which project? name it").
- "star": mark a part true only if it is clearly present. For non-behavioural questions, read situation as context, action as their approach, and result as the outcome or conclusion.
- "improvedAnswer": a stronger version using ONLY facts the candidate stated. Never invent projects, companies, numbers or outcomes. Wherever a detail is missing, insert a short placeholder in square brackets like [which project?] or [measurable result].`;

const FOLLOWUP_PROMPT = `You are an interviewer. Based on the candidate's answer,
ask ONE natural follow-up question that probes deeper: a missing detail,
their personal contribution, a result, or a trade-off they mentioned.
Return ONLY valid JSON: {"followUp": "..."}`;

// Hard limits the AI can't talk its way around. The lowest cap wins.
function applyCaps(score: number, star: Feedback["star"], wordCount: number) {
  const caps: { max: number; reason: string }[] = [];
  if (wordCount < 25) caps.push({ max: 4, reason: "the answer is too short to show much" });
  if (!star.action) caps.push({ max: 5, reason: "it doesn't say what you did" });
  if (!star.result) caps.push({ max: 6, reason: "there's no clear result" });

  const strictest = caps.sort((a, b) => a.max - b.max)[0];
  if (strictest && score > strictest.max) {
    return { score: strictest.max, capReason: strictest.reason };
  }
  return { score, capReason: null };
}

// The AI sometimes returns "false" as text; only real true (or "true") counts
const isTrue = (v: unknown) => v === true || v === "true";

// Keep only real lists of text, max 3 items
const toList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 3) : [];

// Keep only real text
const toText = (v: unknown): string => (typeof v === "string" ? v : "");

export async function POST(req: Request) {
  let body: Partial<FeedbackRequest>;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const mode = body.mode === "followup" ? "followup" : "feedback";
  const role = body.role?.trim().slice(0, 100) || "the role";
  const question = body.question?.trim().slice(0, 1000);
  const answer = body.answer?.trim().slice(0, 5000);

  if (!question || !answer) {
    return NextResponse.json({ error: "Write an answer first." }, { status: 400 });
  }

  const userPrompt = `Role: ${role}
Question: ${question}
Candidate's answer:
"""
${answer}
"""`;

  const userKey = req.headers.get("x-groq-key");

  try {
    if (mode === "followup") {
      const data = await askGroq<FollowUp>({
        system: FOLLOWUP_PROMPT,
        user: userPrompt,
        apiKey: userKey,
      });
      return NextResponse.json({ followUp: toText(data.followUp) });
    }

    const data = await askGroq<Partial<Feedback>>({
      system: FEEDBACK_PROMPT,
      user: userPrompt,
      apiKey: userKey,
      temperature: 0.3, // steadier, less generous scores
    });

    const star: Feedback["star"] = {
      situation: isTrue(data.star?.situation),
      task: isTrue(data.star?.task),
      action: isTrue(data.star?.action),
      result: isTrue(data.star?.result),
    };

    const rawScore = Math.min(Math.max(Math.round(Number(data.score) || 1), 1), 10);
    const wordCount = answer.split(/\s+/).length;
    const { score, capReason } = applyCaps(rawScore, star, wordCount);

    const feedback: Feedback = {
      score,
      summary: toText(data.summary),
      strengths: toList(data.strengths),
      improvements: toList(data.improvements),
      star,
      improvedAnswer: toText(data.improvedAnswer),
      capReason,
    };

    return NextResponse.json(feedback);
  } catch (err) {
    const status = err instanceof GroqError ? err.status : 500;
    const message = err instanceof Error ? err.message : "Something went wrong.";
    return NextResponse.json({ error: message }, { status });
  }
}