import type { PersonRef } from "./cohorts";
import { jsonBody, request } from "./http";
import type { Instalment, ProgrammeEnrollmentStatus } from "./programme-enrollments";
import type { ProgrammeLevel } from "./programmes";

export type ApplicationStatus =
  | "placement"
  | "under_review"
  | "admitted"
  | "enrolled"
  | "waitlisted"
  | "rejected"
  | "withdrawn"
  | "offer_expired";

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  placement: "Placement test",
  under_review: "Under review",
  admitted: "Offer made",
  enrolled: "Enrolled",
  waitlisted: "Waiting list",
  rejected: "Not successful",
  withdrawn: "Withdrawn",
  offer_expired: "Offer expired",
};

export type ProgrammingExperience = "none" | "beginner" | "intermediate" | "advanced";

export const EXPERIENCE_LABELS: Record<ProgrammingExperience, string> = {
  none: "None yet",
  beginner: "Beginner (I've written a little code)",
  intermediate: "Intermediate (I've built small projects)",
  advanced: "Advanced (I code regularly)",
};

export interface ApplicationAnswers {
  phone: string;
  location: string;
  education: string;
  occupation?: string;
  programmingExperience: ProgrammingExperience;
  motivation: string;
  howHeard?: string;
}

export interface SkillVerdict {
  skillId: string;
  skillName: string;
  levelId?: string;
  correct: number;
  total: number;
  percentage: number;
  passed: boolean;
}

export interface ApplicationProgrammeRef {
  _id: string;
  title: string;
  slug: string;
  levels?: ProgrammeLevel[];
  duration?: string;
  certificateType?: string;
}

export interface ApplicationCohortRef {
  _id: string;
  name: string;
  startDate: string;
  endDate?: string | null;
  applicationDeadline?: string | null;
  mode: string;
  venue?: string;
  meetingInfo?: string;
  price: number;
  instalmentCount: number;
  capacity?: number | null;
  status?: string;
}

export interface Application {
  _id: string;
  status: ApplicationStatus;
  answers: ApplicationAnswers;
  placement?: { takenAt?: string; skipped: boolean; verdicts: SkillVerdict[]; recommendedLevelId?: string | null } | null;
  programmeId: ApplicationProgrammeRef | string;
  cohortId: ApplicationCohortRef | string;
  startLevelId?: string | null;
  offerExpiresAt?: string | null;
  recommendedLevelName?: string | null;
  startLevelName?: string | null;
  messageToApplicant?: string;
  submittedAt: string;
  decidedAt?: string | null;
  enrollment?: {
    _id: string;
    status: ProgrammeEnrollmentStatus;
    totalPrice: number;
    amountPaid: number;
    instalments: Instalment[];
    accessExpiresAt?: string | null;
  } | null;
}

export interface PlacementQuestion {
  _id: string;
  questionText: string;
  questionType: "multiple_choice" | "fill_in_the_gap";
  options?: { id: string; text: string }[];
}

export interface PlacementTest {
  levels: {
    levelId: string;
    levelName: string;
    skills: { skillId: string; skillName: string; questions: PlacementQuestion[] }[];
  }[];
  questionsPerSkill: number;
  passPercentage: number;
}

export interface AdmissionLetter {
  applicant: { name: string; email: string; studentId: string | null };
  application: Application;
  institute: {
    instituteName: string;
    tagline?: string;
    logoUrl?: string;
    contactEmail?: string;
    phone?: string;
    address?: string;
  };
  issuedAt: string;
}

export interface StaffApplication extends Application {
  userId: { _id: string; firstName?: string; lastName?: string; email: string; phone?: string; studentId?: string } | string;
  staffNote?: string;
  levels?: ProgrammeLevel[];
  placesTaken?: number;
  decidedBy?: PersonRef | string | null;
}

export interface ApplicationList {
  items: StaffApplication[];
  total: number;
  page: number;
  limit: number;
  statusCounts: Partial<Record<ApplicationStatus, number>>;
}

export function applicationProgramme(application: Application): ApplicationProgrammeRef | null {
  return typeof application.programmeId === "object" && application.programmeId ? application.programmeId : null;
}

export function applicationCohort(application: Application): ApplicationCohortRef | null {
  return typeof application.cohortId === "object" && application.cohortId ? application.cohortId : null;
}

// ---------------------------------------------------------------- Applicants

export function applyToCohort(cohortId: string, answers: ApplicationAnswers): Promise<Application> {
  return request<Application>("/api/applications", jsonBody({ cohortId, answers }), "Your application wasn't sent.");
}

export function getMyApplications(): Promise<Application[]> {
  return request<Application[]>("/api/applications/mine", undefined, "Your applications couldn't be loaded.");
}

export function getApplication(id: string): Promise<Application> {
  return request<Application>(`/api/applications/${id}`, undefined, "This application couldn't be loaded.");
}

export function getPlacementTest(id: string): Promise<PlacementTest> {
  return request<PlacementTest>(`/api/applications/${id}/placement-test`, undefined, "The placement test couldn't be loaded.");
}

export function submitPlacementTest(
  id: string,
  results: { skillId: string; answers: { questionId: string; answer: string }[] }[]
): Promise<Application> {
  return request<Application>(`/api/applications/${id}/placement-test`, jsonBody({ results }), "Your answers weren't submitted.");
}

export function skipPlacementTest(id: string): Promise<Application> {
  return request<Application>(`/api/applications/${id}/placement-test/skip`, { method: "POST" }, "That didn't work. Try again.");
}

export function withdrawApplication(id: string): Promise<Application> {
  return request<Application>(`/api/applications/${id}/withdraw`, { method: "POST" }, "Your application wasn't withdrawn.");
}

export function getAdmissionLetter(id: string): Promise<AdmissionLetter> {
  return request<AdmissionLetter>(`/api/applications/${id}/letter`, undefined, "The admission letter couldn't be loaded.");
}

// ---------------------------------------------------------------- Staff

export function listApplications(params: {
  programmeId?: string;
  cohortId?: string;
  status?: ApplicationStatus;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<ApplicationList> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const qs = query.toString();
  return request<ApplicationList>(`/api/admin/applications${qs ? `?${qs}` : ""}`, undefined, "Applications couldn't be loaded.");
}

export function getApplicationForStaff(id: string): Promise<StaffApplication> {
  return request<StaffApplication>(`/api/admin/applications/${id}`, undefined, "This application couldn't be loaded.");
}

export function admitApplication(id: string, body: { startLevelId?: string; message?: string; note?: string }): Promise<StaffApplication> {
  return request<StaffApplication>(`/api/admin/applications/${id}/admit`, jsonBody(body), "The applicant wasn't admitted.");
}

export function waitlistApplication(id: string, body: { message?: string; note?: string }): Promise<StaffApplication> {
  return request<StaffApplication>(`/api/admin/applications/${id}/waitlist`, jsonBody(body), "The applicant wasn't put on the waiting list.");
}

export function rejectApplication(id: string, body: { message?: string; note?: string }): Promise<StaffApplication> {
  return request<StaffApplication>(`/api/admin/applications/${id}/reject`, jsonBody(body), "The decision wasn't saved.");
}

export function saveApplicationNote(id: string, note: string): Promise<StaffApplication> {
  return request<StaffApplication>(`/api/admin/applications/${id}/note`, jsonBody({ note }, "PATCH"), "The note wasn't saved.");
}
