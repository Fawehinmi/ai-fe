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

export async function getSections(courseId: string): Promise<Section[]> {
  const res = await fetch(`/api/admin/courses/${courseId}/sections`);
  if (!res.ok) throw new Error("Failed to fetch sections");
  return res.json();
}

export async function createSection(
  courseId: string,
  payload: CreateSectionPayload
): Promise<Section> {
  const res = await fetch(`/api/admin/courses/${courseId}/sections`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to create section");
  }
  return res.json();
}

export async function updateSection(
  sectionId: string,
  payload: UpdateSectionPayload
): Promise<Section> {
  const res = await fetch(`/api/admin/sections/${sectionId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to update section");
  }
  return res.json();
}

export async function deleteSection(sectionId: string): Promise<void> {
  const res = await fetch(`/api/admin/sections/${sectionId}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete section");
}

export async function reorderSections(
  courseId: string,
  items: ReorderItem[]
): Promise<void> {
  const res = await fetch(`/api/admin/courses/${courseId}/sections/reorder`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
  if (!res.ok) throw new Error("Failed to reorder sections");
}
