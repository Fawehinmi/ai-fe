import { jsonBody, request } from "./http";

export type AnnouncementScope = "course" | "cohort" | "programme" | "everyone";

export interface Announcement {
  _id: string;
  title: string;
  body: string;
  scope: AnnouncementScope;
  courseId?: string | null;
  cohortId?: string | null;
  programmeId?: string | null;
  audienceLabel: string;
  authorId: { _id: string; firstName?: string; lastName?: string } | string;
  pinned: boolean;
  emailed: boolean;
  recipientsCount?: number;
  editedAt?: string | null;
  createdAt: string;
}

export interface AnnouncementInput {
  title: string;
  body: string;
  scope: AnnouncementScope;
  courseId?: string;
  cohortId?: string;
  programmeId?: string;
  sendEmail?: boolean;
  pinned?: boolean;
}

export const SCOPE_LABELS: Record<AnnouncementScope, string> = {
  course: "A course",
  cohort: "A cohort",
  programme: "A programme",
  everyone: "Everyone",
};

export const SCOPE_DESCRIPTIONS: Record<AnnouncementScope, string> = {
  course: "Everyone taking the course, self-paced or in a cohort.",
  cohort: "Learners with a place in one cohort.",
  programme: "Every learner in the programme, cohort and self-paced.",
  everyone: "Every active account on AI-BBI.",
};

export function authorName(announcement: Pick<Announcement, "authorId">): string {
  const author = announcement.authorId;
  if (!author || typeof author === "string") return "AI-BBI";
  return [author.firstName, author.lastName].filter(Boolean).join(" ") || "AI-BBI";
}

export function plainExcerpt(markdown: string, length = 220): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[(.+?)\]\(.+?\)/g, "$1")
    .replace(/[#>*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > length ? `${plain.slice(0, length)}...` : plain;
}

function qs(params: Record<string, string | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, value);
  const text = query.toString();
  return text ? `?${text}` : "";
}

export function listMyAnnouncements(params: { courseId?: string; before?: string } = {}) {
  return request<{ items: Announcement[]; hasMore: boolean; canPost: boolean }>(`/api/announcements${qs(params)}`, undefined, "Announcements couldn't be loaded.");
}

export function getAnnouncement(id: string): Promise<Announcement> {
  return request<Announcement>(`/api/announcements/${id}`, undefined, "This announcement couldn't be loaded.");
}

export function listStaffAnnouncements(params: { courseId?: string; before?: string } = {}) {
  return request<{ items: Announcement[]; hasMore: boolean }>(`/api/admin/announcements${qs(params)}`, undefined, "Announcements couldn't be loaded.");
}

export function createAnnouncement(input: AnnouncementInput): Promise<Announcement> {
  return request<Announcement>("/api/admin/announcements", jsonBody(input), "The announcement wasn't posted.");
}

export function updateAnnouncement(id: string, input: { title?: string; body?: string; pinned?: boolean }): Promise<Announcement> {
  return request<Announcement>(`/api/admin/announcements/${id}`, jsonBody(input, "PATCH"), "The announcement wasn't saved.");
}

export async function deleteAnnouncement(id: string): Promise<void> {
  await request<void>(`/api/admin/announcements/${id}`, { method: "DELETE" }, "The announcement wasn't deleted.");
}

const WHEN = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
export function formatPosted(iso: string): string {
  return WHEN.format(new Date(iso));
}
