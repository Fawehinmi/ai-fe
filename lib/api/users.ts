import type { Role } from "@/lib/roles";
import { jsonBody, request } from "./http";

export interface UserSummary {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: Role[];
  isActive: boolean;
  isVerified: boolean;
  studentId: string | null;
  lastLogin: string | null;
  createdAt: string | null;
}

export interface UserDetail extends UserSummary {
  phone: string;
  referralCode: string | null;
  onboardingCompleted: boolean;
  streakCount: number;
  invitedAt: string | null;
  deactivatedAt: string | null;
}

export interface UserList {
  items: UserSummary[];
  total: number;
  page: number;
  limit: number;
  roleCounts: Partial<Record<Role, number>>;
}

export interface StaffMember {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: Role[];
}

export interface InviteResult {
  user: UserSummary;
  created: boolean;
  emailSent: boolean;
}

export function displayName(person: { firstName?: string; lastName?: string; email: string }): string {
  return [person.firstName, person.lastName].filter(Boolean).join(" ").trim() || person.email;
}

export function listUsers(params: {
  search?: string;
  role?: Role;
  status?: "active" | "inactive";
  page?: number;
  limit?: number;
}): Promise<UserList> {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.role) query.set("role", params.role);
  if (params.status) query.set("status", params.status);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  return request<UserList>(`/api/admin/users${qs ? `?${qs}` : ""}`, undefined, "People couldn't be loaded.");
}

export function getUser(id: string): Promise<UserDetail> {
  return request<UserDetail>(`/api/admin/users/${id}`, undefined, "This person couldn't be loaded.");
}

export function inviteUser(payload: { email: string; firstName?: string; lastName?: string; roles: Role[] }): Promise<InviteResult> {
  return request<InviteResult>("/api/admin/users/invite", jsonBody(payload), "The invitation wasn't saved.");
}

export function updateUserRoles(id: string, roles: Role[]): Promise<UserSummary> {
  return request<UserSummary>(`/api/admin/users/${id}/roles`, jsonBody({ roles }, "PATCH"), "The roles weren't saved.");
}

export function updateUserStatus(id: string, isActive: boolean): Promise<UserSummary> {
  return request<UserSummary>(`/api/admin/users/${id}/status`, jsonBody({ isActive }, "PATCH"), "The account status wasn't changed.");
}

export function updateUserProfile(id: string, payload: { firstName?: string; lastName?: string; phone?: string }): Promise<UserSummary> {
  return request<UserSummary>(`/api/admin/users/${id}`, jsonBody(payload, "PATCH"), "The details weren't saved.");
}

export function issueStudentId(id: string): Promise<UserSummary> {
  return request<UserSummary>(`/api/admin/users/${id}/student-id`, { method: "POST" }, "The student ID wasn't issued.");
}

/** Active people with a staff role, for pickers. Coordinators can use this too. */
export function listStaff(role: Role): Promise<StaffMember[]> {
  return request<StaffMember[]>(`/api/admin/users/staff?role=${role}`, undefined, "Staff couldn't be loaded.");
}
