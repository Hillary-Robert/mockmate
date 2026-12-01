import { NextResponse } from "next/server";
import { askGroq, GroqError } from "@/lib/groq";
import type { InterviewType, Question, QuestionsRequest } from "@/lib/types";

const TYPES: InterviewType[] = ["mixed", "behavioural", "technical", "motivation"];

const SYSTEM_PROMPT = `You are an experienced hiring manager preparing realistic interview questions.
Return ONLY valid JSON in this exact shape:
{"questions":[{"text":"...","category":"...","tip":"..."}]}
- "text": the question exactly as an interviewer would ask it
- "category": one short label, e.g. "Behavioural", "Technical", "Motivation"
- "tip": one sentence on what a strong answer should show
Make questions specific to the role and job posting. Avoid generic filler and duplicates.`;

export async function POST(req: Request){
  let body: Partial<QuestionsRequest>;

  try{
    body = await req.json();

  }catch{
   return NextResponse.json({ error: "Invalid request body."}, {status: 400})
  }

  // Validate and clean the input
  const role = body.role?.trim().slice(0, 100);
  const jobPosting = body.jobPosting?.trim().slice(0, 6000) ?? "";
  const interviewType = TYPES.includes(body.interviewType as InterviewType)? (body.interviewType as InterviewType) : "mixed"

  const count = Math.min(Math.max(Number(body.count) || 5, 1), 10)

  if(!role){
    return NextResponse.json({error: "Please enter a role." }, { status: 400})
  }

  const userPrompt = [
    `Role: ${role}`,
    `Interview type: ${interviewType}`,
    `Number of questions: ${count}`,
    jobPosting ? `Job posting:\n"""\n${jobPosting}\n"""` : "No job posting provided.",
  ].join("\n");

  // the user's own key from Settings, sent as a header
  const userKey = req.headers.get("x-groq-key");
  try {
    const data = await askGroq<{ questions?: Omit<Question, "id">[] }>({
      system: SYSTEM_PROMPT,
      user: userPrompt,
      apiKey: userKey,
    });

    const questions: Question[] = (data.questions ?? [])
      .filter((q) => q?.text)
      .slice(0, count)
      .map((q) => ({
        id: crypto.randomUUID(),
        text: q.text,
        category: q.category || "General",
        tip: q.tip || "",
      }));

    if (questions.length === 0) {
      return NextResponse.json(
        { error: "No questions were generated. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ questions });
  } catch (err) {
    const status = err instanceof GroqError ? err.status : 500;
    const message = err instanceof Error ? err.message : "Something went wrong.";
    return NextResponse.json({ error: message }, { status });
  }
}



 
