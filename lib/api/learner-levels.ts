import { jsonBody, request } from "./http";

export interface LearnerLevel {
  _id: string;
  name: string;
  description: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLevelPayload {
  name: string;
  description: string;
  order: number;
  isActive?: boolean;
}

export type UpdateLevelPayload = Partial<CreateLevelPayload>;

export function getLevels(): Promise<LearnerLevel[]> {
  return request<LearnerLevel[]>("/api/admin/levels", undefined, "Levels couldn't be loaded.");
}

export function getLevel(id: string): Promise<LearnerLevel> {
  return request<LearnerLevel>(`/api/admin/levels/${id}`, undefined, "This level couldn't be loaded.");
}

export function createLevel(payload: CreateLevelPayload): Promise<LearnerLevel> {
  return request<LearnerLevel>("/api/admin/levels", jsonBody(payload), "The level wasn't created.");
}

export function updateLevel(id: string, payload: UpdateLevelPayload): Promise<LearnerLevel> {
  return request<LearnerLevel>(`/api/admin/levels/${id}`, jsonBody(payload, "PATCH"), "The level wasn't saved.");
}

export async function deleteLevel(id: string): Promise<void> {
  await request<void>(`/api/admin/levels/${id}`, { method: "DELETE" }, "The level wasn't deleted.");
}
