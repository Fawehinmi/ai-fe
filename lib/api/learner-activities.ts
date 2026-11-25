import { jsonBody, request } from "./http";
import type { ActivityKind, GradeCategory, QuestionKind, RevealPolicy } from "./activities";

export type AnswerValue = string | string[] | null;

export interface LearnerActivityListItem {
  _id: string;
  sectionId: string;
  lessonId?: string | null;
  title: string;
  kind: ActivityKind;
  category: GradeCategory;
  order: number;
  maxPoints: number;
  timeLimitMinutes?: number | null;
  maxAttempts: number;
  isRequired: boolean;
  questionCount: number;
  opensAt: string | null;
  dueAt: string | null;
}

export interface LearnerActivity {
  _id: string;
  courseId: string;
  sectionId: string;
  lessonId: string | null;
  title: string;
  instructions: string;
  kind: ActivityKind;
  category: GradeCategory;
  maxPoints: number;
  passPercent: number;
  timeLimitMinutes: number | null;
  maxAttempts: number;
  revealAnswers: RevealPolicy;
  isRequired: boolean;
  questionCount: number;
}

export interface AttemptSummary {
  _id: string;
  attemptNumber: number;
  status: "in_progress" | "submitted" | "graded";
  startedAt: string;
  submittedAt: string | null;
  autoSubmitted: boolean;
  needsMarking: boolean;
  released: boolean;
  score: number | null;
  maxScore: number;
  percent: number | null;
  passed: boolean | null;
}

export interface ActivityDetail {
  activity: LearnerActivity;
  opensAt: string | null;
  dueAt: string | null;
  attempts: AttemptSummary[];
  attemptsLeft: number | null;
  inProgressAttemptId: string | null;
  canStart: boolean;
  reason: "not_open" | "closed" | "no_attempts" | "not_questions" | null;
  bestPercent: number | null;
  passed: boolean;
}

export interface AttemptQuestion {
  _id: string;
  type: QuestionKind;
  text: string;
  points: number;
  options: { id: string; text: string; isCorrect?: boolean }[];
  answer: AnswerValue;
  pointsAwarded?: number | null;
  correct?: boolean | null;
  feedback?: string;
  acceptedAnswers?: string[];
  explanation?: string;
}

export interface AttemptView {
  activity: LearnerActivity;
  attempt: AttemptSummary;
  remainingSeconds: number | null;
  deadlineAt: string | null;
  answersRevealed: boolean;
  questions: AttemptQuestion[];
}

type AnswerList = { questionId: string; value: AnswerValue }[];

export function toAnswerList(answers: Record<string, AnswerValue>): AnswerList {
  return Object.entries(answers).map(([questionId, value]) => ({ questionId, value }));
}

export async function listCourseActivities(courseId: string): Promise<LearnerActivityListItem[]> {
  try {
    return await request<LearnerActivityListItem[]>(`/api/activities/courses/${courseId}`);
  } catch {
    return [];
  }
}

export function getActivityDetail(id: string): Promise<ActivityDetail> {
  return request<ActivityDetail>(`/api/activities/${id}`, undefined, "This activity couldn't be loaded.");
}

export function startAttempt(id: string): Promise<{ attemptId: string }> {
  return request<{ attemptId: string }>(`/api/activities/${id}/attempts`, { method: "POST" }, "The attempt didn't start.");
}

export function getAttempt(attemptId: string): Promise<AttemptView> {
  return request<AttemptView>(`/api/activity-attempts/${attemptId}`, undefined, "This attempt couldn't be loaded.");
}

export function saveAnswers(attemptId: string, answers: Record<string, AnswerValue>): Promise<{ savedAt: string; remainingSeconds: number | null }> {
  return request(`/api/activity-attempts/${attemptId}/answers`, jsonBody({ answers: toAnswerList(answers) }, "PUT"), "Your answers weren't saved.");
}

export function submitAttempt(attemptId: string, answers: Record<string, AnswerValue>): Promise<AttemptView> {
  return request<AttemptView>(`/api/activity-attempts/${attemptId}/submit`, jsonBody({ answers: toAnswerList(answers) }), "Your answers weren't handed in.");
}

const DATE_TIME = new Intl.DateTimeFormat("en-NG", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const DATE = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short" });

export function formatWhen(iso: string): string {
  return DATE_TIME.format(new Date(iso));
}

export function formatShortDate(iso: string): string {
  return DATE.format(new Date(iso));
}
