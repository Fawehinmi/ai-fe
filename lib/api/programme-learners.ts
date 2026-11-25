import { request } from "./http";
import type { Instalment, ProgrammeEnrollmentStatus, ProgrammeTrack } from "./programme-enrollments";

export interface ProgrammeLearner {
  _id: string;
  userId: { _id: string; firstName?: string; lastName?: string; email: string; studentId?: string; phone?: string } | string;
  programmeId: { _id: string; title: string; slug: string } | string;
  cohortId?: { _id: string; name: string; startDate: string } | string | null;
  track: ProgrammeTrack;
  status: ProgrammeEnrollmentStatus;
  totalPrice: number;
  amountPaid: number;
  instalments: Instalment[];
  nextInstalment: Instalment | null;
  accessExpiresAt?: string | null;
  activatedAt?: string | null;
  createdAt: string;
}

export interface ProgrammeLearnerList {
  items: ProgrammeLearner[];
  total: number;
  page: number;
  limit: number;
  statusCounts: Partial<Record<ProgrammeEnrollmentStatus, number>>;
  totals: { paid: number; outstanding: number };
  truncated: boolean;
}

export function listProgrammeLearners(params: {
  programmeId?: string;
  cohortId?: string;
  track?: ProgrammeTrack;
  status?: ProgrammeEnrollmentStatus;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<ProgrammeLearnerList> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const qs = query.toString();
  return request<ProgrammeLearnerList>(`/api/admin/programme-enrollments${qs ? `?${qs}` : ""}`, undefined, "Learners couldn't be loaded.");
}
