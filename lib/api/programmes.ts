import type { Cohort, LearningMode, PersonRef } from "./cohorts";
import { jsonBody, request } from "./http";

export type CertificateType =
  | "course_completion"
  | "semester"
  | "level"
  | "professional_diploma"
  | "full_programme"
  | "project_excellence"
  | "micro_credential";

export const CERTIFICATE_TYPE_LABELS: Record<CertificateType, string> = {
  course_completion: "Course completion certificate",
  semester: "Semester certificate",
  level: "Level certificate",
  professional_diploma: "Professional diploma",
  full_programme: "Full programme certificate",
  project_excellence: "Project excellence certificate",
  micro_credential: "Micro-credential badge",
};

export interface ProgrammeLevel {
  _id: string;
  name: string;
  description: string;
  order: number;
}

export interface Programme {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  duration: string;
  targetAudience: string;
  entryRequirements: string;
  learningOutcomes: string[];
  certificateType: CertificateType;
  learningModes: LearningMode[];
  coverImage: string;
  coordinators: (PersonRef | string)[];
  levels: ProgrammeLevel[];
  isPublished: boolean;
  order: number;
  /** Anyone can pay and learn on their own */
  selfPacedOpen?: boolean;
  selfPacedPrice?: number;
  /** Self-paced access period, in months */
  accessMonths?: number;
  /** 0 means renewal isn't offered */
  renewalPrice?: number;
}

export interface ProgrammeListItem extends Programme {
  courseCount: number;
  cohortCount: number;
}

export interface ProgrammeCourse {
  _id: string;
  title: string;
  isPublished: boolean;
  price: number;
  programmeLevelId: string | null;
  instructors: (PersonRef | string)[];
  order: number;
  thumbnail?: string;
}

export interface ProgrammeDetail extends Programme {
  courses: ProgrammeCourse[];
  cohorts: Cohort[];
}

export type ProgrammeInput = Partial<
  Pick<
    Programme,
    | "title"
    | "slug"
    | "summary"
    | "description"
    | "duration"
    | "targetAudience"
    | "entryRequirements"
    | "learningOutcomes"
    | "certificateType"
    | "learningModes"
    | "coverImage"
    | "order"
    | "selfPacedOpen"
    | "selfPacedPrice"
    | "accessMonths"
    | "renewalPrice"
  >
>;

export function listProgrammes(): Promise<ProgrammeListItem[]> {
  return request<ProgrammeListItem[]>("/api/admin/programmes", undefined, "Programmes couldn't be loaded.");
}

export function getProgramme(id: string): Promise<ProgrammeDetail> {
  return request<ProgrammeDetail>(`/api/admin/programmes/${id}`, undefined, "This programme couldn't be loaded.");
}

export function createProgramme(input: ProgrammeInput & { title: string }): Promise<Programme> {
  return request<Programme>("/api/admin/programmes", jsonBody(input), "The programme wasn't created.");
}

export function updateProgramme(id: string, input: ProgrammeInput): Promise<Programme> {
  return request<Programme>(`/api/admin/programmes/${id}`, jsonBody(input, "PATCH"), "The programme wasn't saved.");
}

export async function deleteProgramme(id: string): Promise<void> {
  await request<void>(`/api/admin/programmes/${id}`, { method: "DELETE" }, "The programme wasn't deleted.");
}

export function toggleProgrammePublish(id: string): Promise<Programme> {
  return request<Programme>(`/api/admin/programmes/${id}/publish`, { method: "PATCH" }, "The programme's status wasn't changed.");
}

export function setProgrammeCoordinators(id: string, userIds: string[]): Promise<Programme> {
  return request<Programme>(`/api/admin/programmes/${id}/coordinators`, jsonBody({ userIds }, "PUT"), "The coordinators weren't saved.");
}

export function addProgrammeLevel(id: string, input: { name: string; description?: string; order?: number }): Promise<ProgrammeLevel[]> {
  return request<ProgrammeLevel[]>(`/api/admin/programmes/${id}/levels`, jsonBody(input), "The level wasn't added.");
}

export function updateProgrammeLevel(
  id: string,
  levelId: string,
  input: { name?: string; description?: string; order?: number }
): Promise<ProgrammeLevel[]> {
  return request<ProgrammeLevel[]>(`/api/admin/programmes/${id}/levels/${levelId}`, jsonBody(input, "PATCH"), "The level wasn't saved.");
}

export function deleteProgrammeLevel(id: string, levelId: string): Promise<ProgrammeLevel[]> {
  return request<ProgrammeLevel[]>(`/api/admin/programmes/${id}/levels/${levelId}`, { method: "DELETE" }, "The level wasn't deleted.");
}
