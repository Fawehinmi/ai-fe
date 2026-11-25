import type { ActivityKind, LatePolicy, QuestionKind, RubricCriterion } from "./activities";
import { jsonBody, request } from "./http";
import type { RubricScore, SubmissionGrade, SubmissionVersion } from "./learner-submissions";

export interface QueueItem {
  type: "submission" | "attempt";
  id: string;
  submittedAt: string;
  isLate: boolean;
  lateDays: number;
  version: number;
  peerFallback: boolean;
  activityId: string;
  courseId: string;
  userId: string;
  activityTitle: string;
  activityKind: ActivityKind | null;
  courseTitle: string;
  learnerName: string;
  learnerEmail: string;
  studentId: string | null;
}

export interface LearnerRef {
  _id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  studentId?: string;
}

export interface StaffSubmissionView {
  submission: {
    _id: string;
    activityId: string;
    userId: string;
    status: "submitted" | "returned" | "graded";
    reviewMode: "instructor" | "peer";
    peerFallback: boolean;
    current: SubmissionVersion;
    history: SubmissionVersion[];
    returnedCount: number;
    returnNote: string;
    grade: (SubmissionGrade & { rubricScores: RubricScore[] }) | null;
    updatedAt: string;
  };
  learner: LearnerRef | null;
  course: { _id: string; title: string } | null;
  activity: {
    _id: string;
    title: string;
    kind: ActivityKind;
    instructions: string;
    maxPoints: number;
    passPercent: number;
    rubric: (RubricCriterion & { _id: string })[];
    latePolicy: LatePolicy;
    allowResubmission: boolean;
    holdGrades: boolean;
  };
}

export interface StaffPeerReview {
  _id: string;
  reviewerId: LearnerRef | string;
  status: "assigned" | "completed" | "expired";
  version: number;
  points: number | null;
  comment: string;
  rubricScores: RubricScore[];
  completedAt?: string;
}

export interface StaffAttemptQuestion {
  _id: string;
  type: QuestionKind;
  text: string;
  options: { id: string; text: string; isCorrect: boolean }[];
  acceptedAnswers: string[];
  keywords: string[];
  points: number;
  explanation: string;
  answer: string | string[] | null;
  autoPoints: number | null;
  manualPoints: number | null;
  correct: boolean | null;
  feedback: string;
  needsMarking: boolean;
}

export interface StaffAttemptView {
  attempt: { _id: string; attemptNumber: number; status: string; submittedAt: string | null; needsMarking: boolean; score: number; maxScore: number; percent: number; passed: boolean | null; released: boolean };
  learner: LearnerRef | null;
  activity: { _id: string; title: string; kind: ActivityKind; maxPoints: number; passPercent: number };
  questions: StaffAttemptQuestion[];
}

export function learnerName(learner: LearnerRef | null | string | undefined): string {
  if (!learner || typeof learner === "string") return "Learner";
  return [learner.firstName, learner.lastName].filter(Boolean).join(" ") || learner.email;
}

export function getQueue(params: { courseId?: string; activityId?: string; type?: "submission" | "attempt" }) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, value);
  const qs = query.toString();
  return request<{ items: QueueItem[]; courses: { _id: string; title: string }[] }>(
    `/api/admin/grading/queue${qs ? `?${qs}` : ""}`,
    undefined,
    "The marking queue couldn't be loaded."
  );
}

export function getStaffSubmission(id: string): Promise<StaffSubmissionView> {
  return request<StaffSubmissionView>(`/api/admin/submissions/${id}`, undefined, "This submission couldn't be loaded.");
}

export function gradeSubmission(
  id: string,
  input: { rubricScores?: { criterionId: string; points: number; comment?: string }[]; points?: number; feedback?: string; waivePenalty?: boolean }
): Promise<StaffSubmissionView> {
  return request<StaffSubmissionView>(`/api/admin/submissions/${id}/grade`, jsonBody(input, "PUT"), "The grade wasn't saved.");
}

export function returnSubmission(id: string, note: string): Promise<StaffSubmissionView> {
  return request<StaffSubmissionView>(`/api/admin/submissions/${id}/return`, jsonBody({ note }), "The work wasn't returned.");
}

export async function getPeerReviewsFor(submissionId: string): Promise<{ reviews: StaffPeerReview[]; reviewsDisagree: boolean } | null> {
  try {
    return await request(`/api/admin/peer-reviews/submissions/${submissionId}`);
  } catch {
    return null;
  }
}

export function getStaffAttempt(id: string): Promise<StaffAttemptView> {
  return request<StaffAttemptView>(`/api/admin/activity-attempts/${id}`, undefined, "This attempt couldn't be loaded.");
}

export function markAttempt(id: string, marks: { questionId: string; points: number; feedback?: string }[]): Promise<StaffAttemptView> {
  return request<StaffAttemptView>(`/api/admin/activity-attempts/${id}/marks`, jsonBody({ marks }, "PUT"), "The marks weren't saved.");
}

// ---------------------------------------------------------------- Moving through the queue

const QUEUE_KEY = "aibbi-marking-queue";

export function rememberQueue(items: QueueItem[]) {
  try {
    sessionStorage.setItem(QUEUE_KEY, JSON.stringify(items.map((item) => ({ type: item.type, id: item.id }))));
  } catch {
    /* storage unavailable */
  }
}

export function queueNeighbours(id: string): { previous: string | null; next: string | null } {
  try {
    const list: { type: string; id: string }[] = JSON.parse(sessionStorage.getItem(QUEUE_KEY) ?? "[]");
    const index = list.findIndex((item) => item.id === id);
    const href = (item?: { type: string; id: string }) => (item ? `/admin/marking/${item.type}/${item.id}` : null);
    if (index === -1) return { previous: null, next: href(list[0]?.id !== id ? list[0] : undefined) };
    return { previous: href(list[index - 1]), next: href(list[index + 1]) };
  } catch {
    return { previous: null, next: null };
  }
}

export function timeAgo(iso: string): string {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of steps) if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
  return "just now";
}
