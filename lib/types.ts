export type InterviewType = "mixed" | "behavioural" | "technical" | "motivation"

export type Question = {
  id: string;
  text: string;
  category: string;
  tip: string;
};

export type QuestionsRequest ={
  role: string;
  jobPosting?: string;
  interviewType: InterviewType;
  count: number;
};


export type QuestionsResponse ={
  questions: Question[];
};

export type FeedbackMode = "feedback" | "followup";

export type FeedbackRequest = {
  mode: FeedbackMode;
  role: string;
  question: string;
  answer: string;
};

export type Feedback = {
  score: number; // 1–10
  summary: string;
  strengths: string[];
  improvements: string[];
  star: {
    situation: boolean;
    task: boolean;
    action: boolean;
    result: boolean;
  };
  improvedAnswer: string;
  capReason: string | null;
};

export type FollowUp = {
  followUp: string;
};

export type SessionResult = {
  question: Question;
  feedback: Feedback;
};