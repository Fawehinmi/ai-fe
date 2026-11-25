import type { SignedUpload } from "@/lib/upload";
import type { ActivityKind, GradeCategory, LatePolicy, RubricCriterion, SubmissionSettings } from "./activities";
import { jsonBody, request } from "./http";

export interface SubmittedFile {
  url: string;
  name: string;
  sizeBytes?: number;
  format?: string;
}

export interface SubmittedLink {
  url: string;
  label: string;
}

export interface SubmissionVersion {
  version: number;
  files: SubmittedFile[];
  links: SubmittedLink[];
  text: string;
  submittedAt: string;
  isLate: boolean;
  lateDays: number;
}

export interface RubricScore {
  criterionId: string;
  points: number;
  comment: string;
}

export interface SubmissionGrade {
  rubricScores: RubricScore[];
  rawPoints: number;
  penaltyPercent: number;
  penaltyWaived: boolean;
  finalPoints: number;
  maxPoints: number;
  percent: number;
  passed: boolean;
  feedback: string;
  gradedAt?: string;
  released: boolean;
}

export interface MySubmissionView {
  activity: {
    _id: string;
    courseId: string;
    sectionId: string;
    title: string;
    instructions: string;
    kind: ActivityKind;
    category: GradeCategory;
    maxPoints: number;
    passPercent: number;
    isRequired: boolean;
    submission: SubmissionSettings;
    latePolicy: LatePolicy;
    allowResubmission: boolean;
    rubric: (RubricCriterion & { _id: string })[];
  };
  opensAt: string | null;
  dueAt: string | null;
  submission: null | {
    _id: string;
    status: "submitted" | "returned" | "graded";
    reviewMode: "instructor" | "peer";
    current: SubmissionVersion;
    versions: number;
    returnNote: string;
    grade: SubmissionGrade | null;
    gradePending: boolean;
  };
  canSubmit: boolean;
  reason: "not_open" | "closed" | "graded" | null;
  latePenaltyIfNow: number;
}

export interface PeerOverview {
  participating: boolean;
  required: number;
  completedByMe: number;
  canReviewMore: boolean;
  openTaskId: string | null;
  openTaskExpiresAt: string | null;
  receivedCount: number;
  peerFallback: boolean;
  received: { rubricScores: RubricScore[]; points: number | null; comment: string; completedAt: string }[];
}

export interface PeerTaskView {
  task: { _id: string; status: "assigned" | "completed" | "expired"; expiresAt: string; rubricScores: RubricScore[]; points: number | null; comment: string };
  activity: { _id: string; title: string; instructions: string; maxPoints: number; rubric: (RubricCriterion & { _id: string })[] };
  work: { files: SubmittedFile[]; links: SubmittedLink[]; text: string };
}

export function getMySubmission(activityId: string): Promise<MySubmissionView> {
  return request<MySubmissionView>(`/api/submissions/activities/${activityId}`, undefined, "This activity couldn't be loaded.");
}

export function signSubmissionUpload(activityId: string, fileName: string): Promise<SignedUpload> {
  return request<SignedUpload>(`/api/submissions/activities/${activityId}/upload-sign`, jsonBody({ fileName }), "The upload couldn't start.");
}

export function submitWork(activityId: string, work: { files: SubmittedFile[]; links: SubmittedLink[]; text: string }): Promise<MySubmissionView> {
  return request<MySubmissionView>(`/api/submissions/activities/${activityId}`, jsonBody(work, "PUT"), "Your work wasn't handed in.");
}

export async function getPeerOverview(activityId: string): Promise<PeerOverview | null> {
  try {
    return await request<PeerOverview>(`/api/peer-reviews/activities/${activityId}`);
  } catch {
    return null;
  }
}

export function requestPeerTask(activityId: string): Promise<{ taskId: string | null; message?: string }> {
  return request(`/api/peer-reviews/activities/${activityId}/request`, { method: "POST" }, "No project could be assigned.");
}

export function getPeerTask(taskId: string): Promise<PeerTaskView> {
  return request<PeerTaskView>(`/api/peer-reviews/tasks/${taskId}`, undefined, "This review couldn't be loaded.");
}

export function completePeerTask(
  taskId: string,
  input: { rubricScores?: { criterionId: string; points: number; comment?: string }[]; points?: number; comment: string }
): Promise<PeerOverview> {
  return request<PeerOverview>(`/api/peer-reviews/tasks/${taskId}`, jsonBody(input, "PUT"), "Your review wasn't handed in.");
}
