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

export interface UpdateQuestionPayload extends Partial<Omit<CreateQuestionPayload, "levelId">> {}

export interface GenerateQuestionsPayload {
  levelId: string;
  count: number;
  questionTypes: QuestionType[];
}

export async function getQuestions(levelId: string): Promise<PlacementQuestion[]> {
  const res = await fetch(`/api/admin/placement-questions?levelId=${levelId}`);
  if (!res.ok) throw new Error("Failed to fetch questions");
  return res.json();
}

export async function createQuestion(
  payload: CreateQuestionPayload
): Promise<PlacementQuestion> {
  const res = await fetch("/api/admin/placement-questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to create question");
  }
  return res.json();
}

export async function updateQuestion(
  id: string,
  payload: UpdateQuestionPayload
): Promise<PlacementQuestion> {
  const res = await fetch(`/api/admin/placement-questions/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to update question");
  }
  return res.json();
}

export async function deleteQuestion(id: string): Promise<void> {
  const res = await fetch(`/api/admin/placement-questions/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete question");
}

export async function activateQuestion(id: string): Promise<PlacementQuestion> {
  const res = await fetch(`/api/admin/placement-questions/${id}/activate`, {
    method: "PATCH",
  });
  if (!res.ok) throw new Error("Failed to activate question");
  return res.json();
}

export async function generateQuestions(
  payload: GenerateQuestionsPayload
): Promise<PlacementQuestion[]> {
  const res = await fetch("/api/admin/placement-questions/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to generate questions");
  }
  return res.json();
}
