export interface Skill {
  _id: string;
  name: string;
  category: string;
  description?: string;
  impliesSkills?: (Skill | string)[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateSkillPayload {
  name: string;
  category: string;
  description?: string;
}

export type UpdateSkillPayload = Partial<CreateSkillPayload>;

export interface SkillRelationshipsData {
  skill: Skill;
  availableSkills: Skill[];
}

export async function getSkills(): Promise<Skill[]> {
  const res = await fetch("/api/admin/skills");
  if (!res.ok) throw new Error("Failed to fetch skills");
  return res.json();
}

export async function getSkill(skillId: string): Promise<Skill> {
  const res = await fetch(`/api/admin/skills/${skillId}`);
  if (!res.ok) throw new Error("Failed to fetch skill");
  return res.json();
}

export async function createSkill(payload: CreateSkillPayload): Promise<Skill> {
  const res = await fetch("/api/admin/skills", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to create skill");
  }
  return res.json();
}

export async function updateSkill(
  skillId: string,
  payload: UpdateSkillPayload
): Promise<Skill> {
  const res = await fetch(`/api/admin/skills/${skillId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to update skill");
  }
  return res.json();
}

export async function getSkillRelationships(skillId: string): Promise<SkillRelationshipsData> {
  const res = await fetch(`/api/admin/skills/${skillId}/relationships`);
  if (!res.ok) throw new Error("Failed to fetch skill relationships");
  return res.json();
}

export async function updateSkillRelationships(
  skillId: string,
  impliesSkills: string[]
): Promise<Skill> {
  const res = await fetch(`/api/admin/skills/${skillId}/relationships`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ impliesSkills }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to update skill relationships");
  }
  return res.json();
}

export async function deleteSkill(skillId: string): Promise<void> {
  const res = await fetch(`/api/admin/skills/${skillId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete skill");
}
