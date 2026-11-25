import { ApiError, jsonBody, request, requestOrNull } from "./http";

export interface QuizQuestion {
  _id: string;
  questionText: string;
  questionType: "multiple_choice" | "true_false" | "fill_in_the_gap";
  options?: { id: string; text: string }[];
}

export interface QuizData {
  _id: string;
  lessonId: string;
  courseId: string;
  title: string;
  instructions?: string;
  passMark: number;
  isRequired: boolean;
  questions: QuizQuestion[];
}

export interface QuizAnswerPayload {
  answers: { questionId: string; answer: string }[];
}

export interface QuizAttemptResult {
  attemptId: string;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  passMark: number;
  answers: {
    questionId: string;
    correct: boolean;
    yourAnswer: string;
    correctAnswer: string;
    explanation?: string;
  }[];
}

export interface QuizAttempt {
  _id: string;
  assessmentId: string;
  userId: string;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  submittedAt: string;
}

export function getStudentQuiz(assessmentId: string): Promise<QuizData | null> {
  return requestOrNull<QuizData>(`/api/student/quizzes/${assessmentId}`, undefined, "The quiz couldn't be loaded.");
}

export function submitQuiz(assessmentId: string, payload: QuizAnswerPayload): Promise<QuizAttemptResult> {
  return request<QuizAttemptResult>(`/api/student/quizzes/${assessmentId}/submit`, jsonBody(payload), "Your answers weren't submitted.");
}

/** Past attempts. An empty list if they can't be loaded, so the quiz still opens. */
export async function getQuizAttempts(assessmentId: string): Promise<QuizAttempt[]> {
  try {
    return (await request<QuizAttempt[]>(`/api/student/quizzes/${assessmentId}/attempts`)) ?? [];
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) throw error;
    return [];
  }
}
