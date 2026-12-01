import { NextResponse } from "next/server";
import { askGroq, GroqError } from "@/lib/groq";
import type { Feedback, FeedbackRequest, FollowUp } from "@/lib/types";

const FEEDBACK_PROMPT = `You are a supportive but honest interview coach.
Evaluate the candidate's answer to the interview question.
Speak directly to the candidate ("you"). Do not invent facts about them.
Return ONLY valid JSON in this exact shape:
{
  "score": 1-10,
  "summary": "one or two sentences overall",
  "strengths": ["..."],
  "improvements": ["..."],
  "star": {"situation": true/false, "task": true/false, "action": true/false, "result": true/false},
  "improvedAnswer": "a stronger version of their answer. Use ONLY facts the candidate stated. Never invent projects, companies, numbers or outcomes. Wherever a detail is missing, insert a placeholder in square brackets like [which project?] or [measurable result]"
}
Give 1-3 strengths and 1-3 improvements. Keep each one short and specific.
For non-behavioural questions, set all STAR values based on whether the answer gives context, approach and outcome.`;

const FOLLOWUP_PROMPT = `You are an interviewer. Based on the candidate's answer,
ask ONE natural follow-up question that probes deeper: a missing detail,
their personal contribution, a result, or a trade-off they mentioned.
Return ONLY valid JSON: {"followUp": "..."}`;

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
    return NextResponse.json(
      { error: "Please write an answer first." },
      { status: 400 }
    );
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
      return NextResponse.json({ followUp: data.followUp ?? "" });
    }

    const data = await askGroq<Partial<Feedback>>({
      system: FEEDBACK_PROMPT,
      user: userPrompt,
      apiKey: userKey,
    });

    // Fill in safe defaults in case the AI leaves something out
    const feedback: Feedback = {
      score: Math.min(Math.max(Number(data.score) || 0, 0), 10),
      summary: data.summary ?? "",
      strengths: data.strengths ?? [],
      improvements: data.improvements ?? [],
      star: {
        situation: !!data.star?.situation,
        task: !!data.star?.task,
        action: !!data.star?.action,
        result: !!data.star?.result,
      },
      improvedAnswer: data.improvedAnswer ?? "",
    };

    return NextResponse.json(feedback);
  } catch (err) {
    const status = err instanceof GroqError ? err.status : 500;
    const message = err instanceof Error ? err.message : "Something went wrong.";
    return NextResponse.json({ error: message }, { status });
  }
}