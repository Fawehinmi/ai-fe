// Quiz types for student-facing quiz experience

export interface QuizQuestion {
  _id: string;
  questionText: string;
  questionType: "multiple_choice" | "true_false" | "fill_in_the_gap";
  options?: { id: string; text: string }[];
  // correctAnswer is not returned to student during quiz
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

export async function getStudentQuiz(assessmentId: string): Promise<QuizData | null> {
  const res = await fetch(`/api/student/quizzes/${assessmentId}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch quiz");
  return res.json();
}

export async function submitQuiz(
  assessmentId: string,
  payload: QuizAnswerPayload
): Promise<QuizAttemptResult> {
  const res = await fetch(`/api/student/quizzes/${assessmentId}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to submit quiz");
  }
  return res.json();
}

export async function getQuizAttempts(assessmentId: string): Promise<QuizAttempt[]> {
  const res = await fetch(`/api/student/quizzes/${assessmentId}/attempts`);
  if (!res.ok) return [];
  return res.json();
}
