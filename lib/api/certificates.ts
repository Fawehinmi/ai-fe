import { jsonBody, request } from "./http";

export const CERTIFICATE_TYPES: { value: string; label: string }[] = [
  { value: "course_completion", label: "Certificate of completion" },
  { value: "level", label: "Level certificate" },
  { value: "semester", label: "Semester certificate" },
  { value: "professional_diploma", label: "Professional diploma" },
  { value: "full_programme", label: "Programme certificate" },
  { value: "project_excellence", label: "Certificate of project excellence" },
  { value: "micro_credential", label: "Micro-credential" },
];
export const typeLabel = (type: string) => CERTIFICATE_TYPES.find((item) => item.value === type)?.label ?? "Certificate";

export interface Certificate {
  _id: string;
  number: string;
  code: string;
  type: string;
  recipientName: string;
  studentId: string;
  title: string;
  description: string;
  grade: number | null;
  issuedAt: string;
  status: "valid" | "revoked";
  revokedReason: string;
}

export interface Completion {
  course: { _id: string; title: string };
  enrolled: boolean;
  eligible: boolean;
  grade: number | null;
  certificate: { code: string; number: string; issuedAt: string } | null;
  checks: { key: string; label: string; done: boolean; detail: string }[];
}

export interface ProgressionRow {
  placeId: string;
  track: string;
  status: string;
  feesPaid: boolean;
  levelIndex: number;
  level: { _id: string; name: string } | null;
  finalLevel: boolean;
  courses: { title: string; completed: boolean }[];
  ready: boolean;
  learner: { name: string; studentId: string | null } | null;
}

export const getMyCertificates = () => request<Certificate[]>("/api/certificates/mine", undefined, "Your certificates couldn't be loaded.");
export const getCompletion = (courseId: string) => request<Completion>(`/api/certificates/courses/${courseId}/completion`, undefined, "Your progress couldn't be loaded.");
export const claimCertificate = (courseId: string) => request<Completion>(`/api/certificates/courses/${courseId}/claim`, { method: "POST" }, "The certificate wasn't issued.");

export function listCertificates(params: { type?: string; status?: string; search?: string; page?: number }) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, String(value));
  return request<{ items: Certificate[]; total: number; page: number; pageSize: number }>(`/api/admin/certificates?${query}`, undefined, "Certificates couldn't be loaded.");
}
export const awardCertificate = (input: { userId: string; type: string; title: string; description?: string; grade?: number }) =>
  request<Certificate>("/api/admin/certificates", jsonBody(input), "The certificate wasn't issued.");
export const revokeCertificate = (id: string, reason: string) =>
  request<Certificate>(`/api/admin/certificates/${id}/revoke`, jsonBody({ reason }, "PATCH"), "The certificate wasn't revoked.");

export function getProgression(params: { cohortId?: string; programmeId?: string }) {
  const query = new URLSearchParams(params as Record<string, string>);
  return request<{ programme: { _id: string; title: string; levels: { _id: string; name: string }[] }; rows: ProgressionRow[] }>(
    `/api/admin/progression?${query}`,
    undefined,
    "Progression couldn't be loaded."
  );
}
export const advanceLevel = (placeId: string) => request(`/api/admin/progression/${placeId}/advance`, { method: "POST" }, "The learner wasn't moved up.");
export const completeProgramme = (placeId: string) => request(`/api/admin/progression/${placeId}/complete`, { method: "POST" }, "The programme wasn't completed.");
