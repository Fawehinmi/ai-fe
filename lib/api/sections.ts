import { jsonBody, request } from "./http";

export interface Section {
  _id: string;
  courseId: string;
  title: string;
  description?: string;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSectionPayload {
  title: string;
  description?: string;
  order?: number;
}

export type UpdateSectionPayload = Partial<CreateSectionPayload & { isPublished: boolean }>;

export interface ReorderItem {
  id: string;
  order: number;
}

export function getSections(courseId: string): Promise<Section[]> {
  return request<Section[]>(`/api/admin/courses/${courseId}/sections`, undefined, "Sections couldn't be loaded.");
}

export function createSection(courseId: string, payload: CreateSectionPayload): Promise<Section> {
  return request<Section>(`/api/admin/courses/${courseId}/sections`, jsonBody(payload), "The section wasn't added.");
}

export function updateSection(sectionId: string, payload: UpdateSectionPayload): Promise<Section> {
  return request<Section>(`/api/admin/sections/${sectionId}`, jsonBody(payload, "PATCH"), "The section wasn't saved.");
}

export async function deleteSection(sectionId: string): Promise<void> {
  await request<void>(`/api/admin/sections/${sectionId}`, { method: "DELETE" }, "The section wasn't deleted.");
}

export async function reorderSections(courseId: string, items: ReorderItem[]): Promise<void> {
  await request<void>(`/api/admin/courses/${courseId}/sections/reorder`, jsonBody({ items }, "PATCH"), "The new order wasn't saved.");
}
