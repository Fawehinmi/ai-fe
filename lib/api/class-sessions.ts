import type { PersonRef } from "./cohorts";
import { jsonBody, request } from "./http";

export type SessionMode = "online" | "physical" | "hybrid";
export type AttendanceStatus = "present" | "late" | "absent" | "excused";

export const SESSION_MODE_LABELS: Record<SessionMode, string> = { online: "Online", physical: "In person", hybrid: "Hybrid" };
export const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = { present: "Present", late: "Late", absent: "Absent", excused: "Excused" };
export const ATTENDANCE_ORDER: AttendanceStatus[] = ["present", "late", "absent", "excused"];

export interface ClassSession {
  _id: string;
  cohortId: { _id: string; name: string; startDate?: string; mode?: string; venue?: string } | string;
  programmeId: string;
  courseId?: { _id: string; title: string } | string | null;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  mode: SessionMode;
  meetingUrl: string;
  venue: string;
  recordingUrl: string;
  materialsUrl: string;
  instructors: (PersonRef | string)[];
  status: "scheduled" | "cancelled";
  cancelReason: string;
  attendance?: Partial<Record<AttendanceStatus, number>>;
}

export interface RegisterEntry {
  userId: string;
  name: string;
  email: string;
  studentId: string | null;
  status: AttendanceStatus | null;
  method: "register" | "check_in" | null;
  note: string;
  checkedInAt: string | null;
}

export interface ClassSessionDetail extends ClassSession {
  checkIn: { open: boolean; code: string | null; closesAt: string | null };
  register: RegisterEntry[];
}

export interface ManageableCohort {
  _id: string;
  name: string;
  programmeId: { _id: string; title: string } | string;
  startDate: string;
  endDate?: string;
  mode: SessionMode;
  venue?: string;
  meetingInfo?: string;
  status: string;
}

export interface SessionInput {
  cohortId?: string;
  courseId?: string | null;
  title?: string;
  description?: string;
  startsAt?: string;
  endsAt?: string;
  mode?: SessionMode;
  meetingUrl?: string;
  venue?: string;
  materialsUrl?: string;
  recordingUrl?: string;
  status?: "scheduled" | "cancelled";
  cancelReason?: string;
}

export interface AttendanceSummary {
  present: number;
  late: number;
  absent: number;
  excused: number;
  unmarked: number;
  rate: number | null;
}

export interface CohortAttendance {
  cohort: { _id: string; name: string };
  sessionsHeld: number;
  learners: (AttendanceSummary & { userId: string; name: string; email: string; studentId: string | null })[];
}

export interface ScheduleItem extends ClassSession {
  myAttendance: AttendanceStatus | null;
  checkInOpen: boolean;
}

export interface MyAttendance extends AttendanceSummary {
  cohortId: string;
  cohortName: string;
  sessionsHeld: number;
}

export function sessionCohortName(session: Pick<ClassSession, "cohortId">): string {
  return typeof session.cohortId === "object" && session.cohortId ? session.cohortId.name : "Cohort";
}

export function sessionCourseTitle(session: Pick<ClassSession, "courseId">): string | null {
  return typeof session.courseId === "object" && session.courseId ? session.courseId.title : null;
}

// ---------------------------------------------------------------- Staff

export function listClassSessions(params: { cohortId?: string; from?: string; to?: string }): Promise<ClassSession[]> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, value);
  const qs = query.toString();
  return request<ClassSession[]>(`/api/admin/class-sessions${qs ? `?${qs}` : ""}`, undefined, "Classes couldn't be loaded.");
}

export function listManageableCohorts(): Promise<ManageableCohort[]> {
  return request<ManageableCohort[]>("/api/admin/class-sessions/cohorts", undefined, "Cohorts couldn't be loaded.");
}

export function getClassSession(id: string): Promise<ClassSessionDetail> {
  return request<ClassSessionDetail>(`/api/admin/class-sessions/${id}`, undefined, "This class couldn't be loaded.");
}

export function createClassSession(input: SessionInput & { cohortId: string; title: string; startsAt: string; endsAt: string }): Promise<ClassSessionDetail> {
  return request<ClassSessionDetail>("/api/admin/class-sessions", jsonBody(input), "The class wasn't scheduled.");
}

export function updateClassSession(id: string, input: SessionInput): Promise<ClassSessionDetail> {
  return request<ClassSessionDetail>(`/api/admin/class-sessions/${id}`, jsonBody(input, "PATCH"), "The class wasn't saved.");
}

export async function deleteClassSession(id: string): Promise<void> {
  await request<void>(`/api/admin/class-sessions/${id}`, { method: "DELETE" }, "The class wasn't deleted.");
}

export function saveRegister(id: string, records: { userId: string; status: AttendanceStatus; note?: string }[]): Promise<ClassSessionDetail> {
  return request<ClassSessionDetail>(`/api/admin/class-sessions/${id}/attendance`, jsonBody({ records }, "PUT"), "The register wasn't saved.");
}

export function openCheckIn(id: string, minutes = 15): Promise<ClassSessionDetail> {
  return request<ClassSessionDetail>(`/api/admin/class-sessions/${id}/check-in-code`, jsonBody({ minutes }), "Check-in didn't open.");
}

export function closeCheckIn(id: string): Promise<ClassSessionDetail> {
  return request<ClassSessionDetail>(`/api/admin/class-sessions/${id}/check-in-code`, { method: "DELETE" }, "Check-in didn't close.");
}

export function getCohortAttendance(cohortId: string): Promise<CohortAttendance> {
  return request<CohortAttendance>(`/api/admin/class-sessions/cohorts/${cohortId}/attendance`, undefined, "Attendance couldn't be loaded.");
}

// ---------------------------------------------------------------- Learners

export function getMySchedule(): Promise<ScheduleItem[]> {
  return request<ScheduleItem[]>("/api/class-sessions/mine", undefined, "Your schedule couldn't be loaded.");
}

export function getMyAttendance(): Promise<MyAttendance[]> {
  return request<MyAttendance[]>("/api/class-sessions/mine/attendance", undefined, "Your attendance couldn't be loaded.");
}

export function checkInToClass(id: string, code: string): Promise<{ status: AttendanceStatus; alreadyMarked: boolean }> {
  return request<{ status: AttendanceStatus; alreadyMarked: boolean }>(`/api/class-sessions/${id}/check-in`, jsonBody({ code }), "You weren't checked in.");
}

// ---------------------------------------------------------------- Dates and times

const DAY_FORMAT = new Intl.DateTimeFormat("en-NG", { weekday: "short", day: "numeric", month: "short" });
const TIME_FORMAT = new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit" });

export function formatDay(iso: string): string {
  return DAY_FORMAT.format(new Date(iso));
}

export function formatTimeRange(startIso: string, endIso: string): string {
  return `${TIME_FORMAT.format(new Date(startIso))} to ${TIME_FORMAT.format(new Date(endIso))}`;
}

export function dayKey(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function timeInput(iso: string): string {
  const date = new Date(iso);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
