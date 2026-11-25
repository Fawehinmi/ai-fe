import { jsonBody, request, requestOrNull } from "./http";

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

export function getAssessment(lessonId: string): Promise<Assessment | null> {
  return requestOrNull<Assessment>(`/api/admin/lessons/${lessonId}/assessment`, undefined, "The quiz couldn't be loaded.");
}

export function createAssessment(lessonId: string, payload: CreateAssessmentPayload): Promise<Assessment> {
  return request<Assessment>(`/api/admin/lessons/${lessonId}/assessment`, jsonBody(payload), "The quiz wasn't added.");
}

export function updateAssessment(assessmentId: string, payload: UpdateAssessmentPayload): Promise<Assessment> {
  return request<Assessment>(`/api/admin/assessments/${assessmentId}`, jsonBody(payload, "PATCH"), "The quiz settings weren't saved.");
}

export async function deleteAssessment(assessmentId: string): Promise<void> {
  await request<void>(`/api/admin/assessments/${assessmentId}`, { method: "DELETE" }, "The quiz wasn't deleted.");
}

export function addQuestionsToAssessment(assessmentId: string, questionIds: string[]): Promise<Assessment> {
  return request<Assessment>(`/api/admin/assessments/${assessmentId}/questions/add`, jsonBody({ questionIds }), "The questions weren't added.");
}

export function removeQuestionFromAssessment(assessmentId: string, questionId: string): Promise<Assessment> {
  return request<Assessment>(
    `/api/admin/assessments/${assessmentId}/questions/${questionId}`,
    { method: "DELETE" },
    "The question wasn't removed."
  );
}
