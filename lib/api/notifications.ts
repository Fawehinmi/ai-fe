import { jsonBody, request } from "./http";

export type NotificationCategory = "grades" | "deadlines" | "announcements" | "discussion" | "classes" | "admissions" | "payments" | "general";

export interface AppNotification {
  _id: string;
  type: string;
  category: NotificationCategory;
  title: string;
  body: string;
  link: string;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPage {
  items: AppNotification[];
  unreadCount: number;
  hasMore: boolean;
}

/** Kinds a person can switch email on or off for. Admissions and payments always email. */
export const EMAIL_CHOICES: { key: NotificationCategory; label: string; description: string }[] = [
  { key: "grades", label: "Grades and feedback", description: "When your work is graded, returned for changes, or reviewed by classmates." },
  { key: "deadlines", label: "Deadlines", description: "A reminder 24 hours before cohort work is due, if you haven't handed it in." },
  { key: "announcements", label: "Announcements", description: "News from your instructors and coordinators." },
  { key: "discussion", label: "Discussion replies", description: "When someone replies to your threads or posts, or accepts your answer." },
  { key: "classes", label: "Live classes", description: "New classes, changes of time or place, and cancellations." },
];

export function listNotifications(params: { before?: string; limit?: number } = {}): Promise<NotificationPage> {
  const query = new URLSearchParams();
  if (params.before) query.set("before", params.before);
  if (params.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  return request<NotificationPage>(`/api/notifications${qs ? `?${qs}` : ""}`, undefined, "Notifications couldn't be loaded.");
}

export async function getUnreadCount(): Promise<number> {
  const result = await request<{ unreadCount: number }>("/api/notifications/unread-count");
  return result.unreadCount;
}

export function markNotificationRead(id: string): Promise<{ unreadCount: number }> {
  return request(`/api/notifications/${id}/read`, { method: "PATCH" });
}

export function markAllNotificationsRead(): Promise<{ unreadCount: number }> {
  return request("/api/notifications/read-all", { method: "POST" }, "Notifications weren't marked as read.");
}

export function getEmailPreferences(): Promise<{ email: Record<string, boolean> }> {
  return request("/api/notifications/preferences", undefined, "Your email settings couldn't be loaded.");
}

export function saveEmailPreferences(email: Record<string, boolean>): Promise<{ email: Record<string, boolean> }> {
  return request("/api/notifications/preferences", jsonBody({ email }, "PUT"), "Your email settings weren't saved.");
}

export function relativeTime(iso: string): string {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  if (Math.abs(seconds) < 60) return "just now";
  const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of steps) if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
  return "just now";
}
