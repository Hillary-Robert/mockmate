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
}


export type QuestionsResponse ={
  questions: Question[];
}