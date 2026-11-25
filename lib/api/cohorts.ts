import { jsonBody, request } from "./http";

export interface PersonRef {
  _id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export function personName(person: PersonRef | string): string {
  if (typeof person === "string") return "Unknown";
  return [person.firstName, person.lastName].filter(Boolean).join(" ").trim() || person.email || "Unknown";
}

export type LearningMode = "online" | "hybrid" | "physical";

export const LEARNING_MODE_LABELS: Record<LearningMode, string> = {
  online: "Online",
  hybrid: "Hybrid",
  physical: "In person",
};

export const ALL_LEARNING_MODES: LearningMode[] = ["online", "hybrid", "physical"];

export type CohortStatus = "planned" | "open" | "running" | "completed" | "cancelled";

export const COHORT_STATUS_LABELS: Record<CohortStatus, string> = {
  planned: "Planned",
  open: "Open for applications",
  running: "Running",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const ALL_COHORT_STATUSES: CohortStatus[] = ["planned", "open", "running", "completed", "cancelled"];

export interface CohortProgrammeRef {
  _id: string;
  title: string;
  slug: string;
  learningModes: LearningMode[];
}

export interface Cohort {
  _id: string;
  programmeId: CohortProgrammeRef | string;
  name: string;
  startDate: string;
  endDate?: string | null;
  applicationDeadline?: string | null;
  mode: LearningMode;
  venue: string;
  meetingInfo: string;
  capacity?: number | null;
  coordinators: (PersonRef | string)[];
  status: CohortStatus;
  notes: string;
  /** Full fee in naira */
  price?: number;
  /** 1 = pay in full, 2 or 3 = instalments */
  instalmentCount?: number;
}

export interface CohortInput {
  name?: string;
  startDate?: string;
  endDate?: string;
  applicationDeadline?: string;
  mode?: LearningMode;
  venue?: string;
  meetingInfo?: string;
  capacity?: number;
  status?: CohortStatus;
  notes?: string;
  price?: number;
  instalmentCount?: number;
}

export function cohortProgramme(cohort: Cohort): CohortProgrammeRef | null {
  return typeof cohort.programmeId === "object" && cohort.programmeId ? cohort.programmeId : null;
}

export function cohortProgrammeId(cohort: Cohort): string {
  return typeof cohort.programmeId === "string" ? cohort.programmeId : cohort.programmeId?._id ?? "";
}

export function listCohorts(programmeId?: string): Promise<Cohort[]> {
  const url = programmeId ? `/api/admin/cohorts?programmeId=${encodeURIComponent(programmeId)}` : "/api/admin/cohorts";
  return request<Cohort[]>(url, undefined, "Cohorts couldn't be loaded.");
}

export function getCohort(id: string): Promise<Cohort> {
  return request<Cohort>(`/api/admin/cohorts/${id}`, undefined, "This cohort couldn't be loaded.");
}

export function createCohort(input: CohortInput & { programmeId: string; name: string; startDate: string }): Promise<Cohort> {
  return request<Cohort>("/api/admin/cohorts", jsonBody(input), "The cohort wasn't created.");
}

export function updateCohort(id: string, input: CohortInput): Promise<Cohort> {
  return request<Cohort>(`/api/admin/cohorts/${id}`, jsonBody(input, "PATCH"), "The cohort wasn't saved.");
}

export async function deleteCohort(id: string): Promise<void> {
  await request<void>(`/api/admin/cohorts/${id}`, { method: "DELETE" }, "The cohort wasn't deleted.");
}

export function setCohortCoordinators(id: string, userIds: string[]): Promise<Cohort> {
  return request<Cohort>(`/api/admin/cohorts/${id}/coordinators`, jsonBody({ userIds }, "PUT"), "The coordinators weren't saved.");
}
