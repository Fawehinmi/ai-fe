import { jsonBody, request } from "./http";

export type DiscussionSpace = "course" | "cohort";
export type ThreadKind = "question" | "discussion";
export type ReportReason = "spam" | "abuse" | "off_topic" | "cheating" | "other";

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: "abuse", label: "Abusive or unkind" },
  { value: "spam", label: "Spam or advertising" },
  { value: "cheating", label: "Sharing answers to graded work" },
  { value: "off_topic", label: "Off topic" },
  { value: "other", label: "Something else" },
];

export interface SpaceInfo {
  space: DiscussionSpace;
  courseId?: string;
  cohortId?: string;
  label: string;
  moderator: boolean;
}

export interface ThreadListItem {
  _id: string;
  kind: ThreadKind;
  title: string;
  excerpt: string;
  author: string;
  staffLabel: string | null;
  mine: boolean;
  replyCount: number;
  answered: boolean;
  pinned: boolean;
  locked: boolean;
  hidden: boolean;
  lessonId?: string | null;
  activityId?: string | null;
  lastActivityAt: string;
  createdAt: string;
}

export interface ThreadList {
  space: { space: DiscussionSpace; label: string; moderator: boolean };
  total: number;
  page: number;
  pageSize: number;
  items: ThreadListItem[];
}

export interface ReplyView {
  _id: string;
  body: string;
  author: string;
  staffLabel: string | null;
  mine: boolean;
  helpfulCount: number;
  markedHelpful: boolean;
  accepted: boolean;
  hidden: boolean;
  hiddenReason: string;
  editedAt?: string | null;
  createdAt: string;
}

export interface ThreadView {
  space: { space: DiscussionSpace; courseId?: string | null; cohortId?: string | null; label: string; moderator: boolean };
  thread: {
    _id: string;
    kind: ThreadKind;
    title: string;
    body: string;
    author: string;
    staffLabel: string | null;
    mine: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canAccept: boolean;
    canReply: boolean;
    pinned: boolean;
    locked: boolean;
    hidden: boolean;
    hiddenReason: string;
    acceptedReplyId?: string | null;
    replyCount: number;
    lessonId?: string | null;
    editedAt?: string | null;
    createdAt: string;
  };
  replies: ReplyView[];
}

export interface StaffReportItem {
  id: string;
  threadId: string;
  replyId: string | null;
  threadTitle: string;
  isReply: boolean;
  excerpt: string;
  authorName: string;
  hidden: boolean;
  hiddenAutomatically: boolean;
  link: string;
  firstReportedAt: string;
  reports: { reason: ReportReason; reasonLabel: string; note: string; reporterName: string; createdAt: string }[];
}

function qs(params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== "") query.set(key, String(value));
  const text = query.toString();
  return text ? `?${text}` : "";
}

export function getSpaces(courseId: string): Promise<SpaceInfo[]> {
  return request<SpaceInfo[]>(`/api/discussions/spaces${qs({ courseId })}`, undefined, "This course's discussion couldn't be loaded.");
}

export function listThreads(params: {
  space: DiscussionSpace;
  courseId?: string;
  cohortId?: string;
  lessonId?: string;
  sort?: "recent" | "unanswered" | "active";
  q?: string;
  page?: number;
}): Promise<ThreadList> {
  return request<ThreadList>(`/api/discussions/threads${qs(params)}`, undefined, "Threads couldn't be loaded.");
}

export function createThread(input: {
  space: DiscussionSpace;
  courseId?: string;
  cohortId?: string;
  lessonId?: string;
  kind: ThreadKind;
  title: string;
  body: string;
}): Promise<ThreadView> {
  return request<ThreadView>("/api/discussions/threads", jsonBody(input), "Your thread wasn't posted.");
}

export function getThread(id: string): Promise<ThreadView> {
  return request<ThreadView>(`/api/discussions/threads/${id}`, undefined, "This thread couldn't be loaded.");
}

export function updateThread(id: string, input: { title?: string; body?: string }): Promise<ThreadView> {
  return request<ThreadView>(`/api/discussions/threads/${id}`, jsonBody(input, "PATCH"), "Your changes weren't saved.");
}

export async function deleteThread(id: string): Promise<void> {
  await request<void>(`/api/discussions/threads/${id}`, { method: "DELETE" }, "The thread wasn't deleted.");
}

export function replyTo(threadId: string, body: string): Promise<ThreadView> {
  return request<ThreadView>(`/api/discussions/threads/${threadId}/replies`, jsonBody({ body }), "Your reply wasn't posted.");
}

export function updateReply(id: string, body: string): Promise<ThreadView> {
  return request<ThreadView>(`/api/discussions/replies/${id}`, jsonBody({ body }, "PATCH"), "Your changes weren't saved.");
}

export function deleteReply(id: string): Promise<ThreadView> {
  return request<ThreadView>(`/api/discussions/replies/${id}`, { method: "DELETE" }, "The reply wasn't deleted.");
}

export function toggleHelpful(id: string): Promise<{ markedHelpful: boolean; helpfulCount: number }> {
  return request(`/api/discussions/replies/${id}/helpful`, { method: "POST" }, "That didn't work.");
}

export function acceptAnswer(threadId: string, replyId: string | null): Promise<ThreadView> {
  return request<ThreadView>(`/api/discussions/threads/${threadId}/accept`, jsonBody({ replyId }), "The answer wasn't marked.");
}

export function moderateThread(id: string, input: { pinned?: boolean; locked?: boolean; hidden?: boolean; reason?: string }): Promise<ThreadView> {
  return request<ThreadView>(`/api/discussions/threads/${id}/moderate`, jsonBody(input, "PATCH"), "That change wasn't saved.");
}

export function moderateReply(id: string, input: { hidden: boolean; reason?: string }): Promise<ThreadView> {
  return request<ThreadView>(`/api/discussions/replies/${id}/moderate`, jsonBody(input, "PATCH"), "That change wasn't saved.");
}

export function reportPost(input: { threadId: string; replyId?: string; reason: ReportReason; note?: string }): Promise<{ reported: boolean; alreadyReported: boolean }> {
  return request("/api/discussions/reports", jsonBody(input), "Your report wasn't sent.");
}

export function listReports(status: "open" | "resolved" | "dismissed" = "open"): Promise<{ items: StaffReportItem[] }> {
  return request(`/api/admin/discussion-reports${qs({ status })}`, undefined, "Reports couldn't be loaded.");
}

export function resolveReport(id: string, action: "hide" | "dismiss", reason?: string): Promise<{ resolved: boolean }> {
  return request(`/api/admin/discussion-reports/${id}`, jsonBody({ action, reason }, "PATCH"), "That report wasn't updated.");
}

const WHEN = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
export function formatPostTime(iso: string): string {
  return WHEN.format(new Date(iso));
}

// ---------------------------------------------------------------- Staff

export interface StaffThreadItem {
  _id: string;
  space: DiscussionSpace;
  spaceLabel: string;
  courseId?: string | null;
  cohortId?: string | null;
  kind: ThreadKind;
  title: string;
  excerpt: string;
  author: string;
  staffLabel: string | null;
  replyCount: number;
  answered: boolean;
  staffReplied: boolean;
  pinned: boolean;
  locked: boolean;
  hidden: boolean;
  createdAt: string;
  lastActivityAt: string;
}

export interface StaffThreadList {
  items: StaffThreadItem[];
  total: number;
  unansweredCount: number;
  page: number;
  pageSize: number;
}

export function listStaffThreads(params: { courseId?: string; cohortId?: string; filter?: "unanswered" | "all"; page?: number }): Promise<StaffThreadList> {
  return request<StaffThreadList>(`/api/admin/discussions${qs(params)}`, undefined, "Discussions couldn't be loaded.");
}

export function getStaffDiscussionSpaces(): Promise<{ courses: { _id: string; title: string }[]; cohorts: { _id: string; name: string }[] }> {
  return request(`/api/admin/discussions/spaces`, undefined, "Your courses and cohorts couldn't be loaded.");
}
