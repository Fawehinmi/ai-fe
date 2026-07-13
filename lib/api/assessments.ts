export type AssessmentType = "quiz" | "assignment";

export interface Assessment {
  _id: string;
  lessonId: string;
  courseId: string;
  type: AssessmentType;
  title: string;
  instructions?: string;
  questions: any[];
  passMark: number;
  isRequired: boolean;
  dueInDays?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssessmentPayload {
  courseId: string;
  type: AssessmentType;
  title: string;
  instructions?: string;
  passMark?: number;
  isRequired?: boolean;
  dueInDays?: number;
}

export interface UpdateAssessmentPayload {
  type?: AssessmentType;
  title?: string;
  instructions?: string;
  passMark?: number;
  isRequired?: boolean;
  dueInDays?: number;
}

export async function getAssessment(lessonId: string): Promise<Assessment | null> {
  const res = await fetch(`/api/admin/lessons/${lessonId}/assessment`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch assessment");
  return res.json();
}

export async function createAssessment(
  lessonId: string,
  payload: CreateAssessmentPayload
): Promise<Assessment> {
  const res = await fetch(`/api/admin/lessons/${lessonId}/assessment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to create assessment");
  }
  return res.json();
}

export async function updateAssessment(
  assessmentId: string,
  payload: UpdateAssessmentPayload
): Promise<Assessment> {
  const res = await fetch(`/api/admin/assessments/${assessmentId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to update assessment");
  }
  return res.json();
}

export async function deleteAssessment(assessmentId: string): Promise<void> {
  const res = await fetch(`/api/admin/assessments/${assessmentId}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete assessment");
}

export async function addQuestionsToAssessment(
  assessmentId: string,
  questionIds: string[]
): Promise<Assessment> {
  const res = await fetch(`/api/admin/assessments/${assessmentId}/questions/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ questionIds }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to add questions");
  }
  return res.json();
}

export async function removeQuestionFromAssessment(
  assessmentId: string,
  questionId: string
): Promise<Assessment> {
  const res = await fetch(
    `/api/admin/assessments/${assessmentId}/questions/${questionId}`,
    { method: "DELETE" }
  );
  if (!res.ok) throw new Error("Failed to remove question");
  return res.json();
}
