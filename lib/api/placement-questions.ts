import { jsonBody, request } from "./http";

export type QuestionType = "multiple_choice" | "fill_in_the_gap";
export type GradingStrategy = "exact" | "fuzzy" | "ai";

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface PlacementQuestion {
  _id: string;
  levelId: string;
  questionText: string;
  questionType: QuestionType;
  options: QuestionOption[];
  correctAnswer?: string;
  gradingStrategy: GradingStrategy;
  explanation?: string;
  difficultyEstimate: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuestionPayload {
  levelId: string;
  questionText: string;
  questionType: QuestionType;
  options?: QuestionOption[];
  correctAnswer?: string;
  gradingStrategy?: GradingStrategy;
  explanation?: string;
  difficultyEstimate?: number;
  isActive?: boolean;
}

export type UpdateQuestionPayload = Partial<Omit<CreateQuestionPayload, "levelId">>;

export interface GenerateQuestionsPayload {
  levelId: string;
  count: number;
  questionTypes: QuestionType[];
}

export function getQuestions(levelId: string): Promise<PlacementQuestion[]> {
  return request<PlacementQuestion[]>(
    `/api/admin/placement-questions?levelId=${encodeURIComponent(levelId)}`,
    undefined,
    "Questions couldn't be loaded."
  );
}

export function createQuestion(payload: CreateQuestionPayload): Promise<PlacementQuestion> {
  return request<PlacementQuestion>("/api/admin/placement-questions", jsonBody(payload), "The question wasn't created.");
}

export function updateQuestion(id: string, payload: UpdateQuestionPayload): Promise<PlacementQuestion> {
  return request<PlacementQuestion>(`/api/admin/placement-questions/${id}`, jsonBody(payload, "PATCH"), "The question wasn't saved.");
}

export async function deleteQuestion(id: string): Promise<void> {
  await request<void>(`/api/admin/placement-questions/${id}`, { method: "DELETE" }, "The question wasn't deleted.");
}

export function activateQuestion(id: string): Promise<PlacementQuestion> {
  return request<PlacementQuestion>(`/api/admin/placement-questions/${id}/activate`, { method: "PATCH" }, "The question wasn't activated.");
}

export function generateQuestions(payload: GenerateQuestionsPayload): Promise<PlacementQuestion[]> {
  return request<PlacementQuestion[]>("/api/admin/placement-questions/generate", jsonBody(payload), "Questions weren't generated.");
}
