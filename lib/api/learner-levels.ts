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

export interface UpdateLevelPayload extends Partial<CreateLevelPayload> {}

export async function getLevels(): Promise<LearnerLevel[]> {
  const res = await fetch("/api/admin/levels");
  if (!res.ok) throw new Error("Failed to fetch levels");
  return res.json();
}

export async function getLevel(id: string): Promise<LearnerLevel> {
  const res = await fetch(`/api/admin/levels/${id}`);
  if (!res.ok) throw new Error("Failed to fetch level");
  return res.json();
}

export async function createLevel(payload: CreateLevelPayload): Promise<LearnerLevel> {
  const res = await fetch("/api/admin/levels", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to create level");
  }
  return res.json();
}

export async function updateLevel(
  id: string,
  payload: UpdateLevelPayload
): Promise<LearnerLevel> {
  const res = await fetch(`/api/admin/levels/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to update level");
  }
  return res.json();
}

export async function deleteLevel(id: string): Promise<void> {
  const res = await fetch(`/api/admin/levels/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete level");
}
