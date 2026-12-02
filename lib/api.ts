import { getOwnKey } from "./storage";
import type {
  Feedback,
  FeedbackRequest,
  FollowUp,
  QuestionsRequest,
  QuestionsResponse,
} from "./types";

async function post<T>(url: string, body: unknown): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const ownKey = getOwnKey();
  if (ownKey) headers["x-groq-key"] = ownKey;

  const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data as T;
}

export const generateQuestions = (req: QuestionsRequest) =>
  post<QuestionsResponse>("/api/questions", req);

export const getFeedback = (req: Omit<FeedbackRequest, "mode">) =>
  post<Feedback>("/api/feedback", { ...req, mode: "feedback" });

export const getFollowUp = (req: Omit<FeedbackRequest, "mode">) =>
  post<FollowUp>("/api/feedback", { ...req, mode: "followup" });