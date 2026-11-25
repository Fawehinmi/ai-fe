import { jsonBody, request } from "./http";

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

export function getSkills(): Promise<Skill[]> {
  return request<Skill[]>("/api/admin/skills", undefined, "Skills couldn't be loaded.");
}

export function getSkill(skillId: string): Promise<Skill> {
  return request<Skill>(`/api/admin/skills/${skillId}`, undefined, "This skill couldn't be loaded.");
}

export function createSkill(payload: CreateSkillPayload): Promise<Skill> {
  return request<Skill>("/api/admin/skills", jsonBody(payload), "The skill wasn't created.");
}

export function updateSkill(skillId: string, payload: UpdateSkillPayload): Promise<Skill> {
  return request<Skill>(`/api/admin/skills/${skillId}`, jsonBody(payload, "PATCH"), "The skill wasn't saved.");
}

export function getSkillRelationships(skillId: string): Promise<SkillRelationshipsData> {
  return request<SkillRelationshipsData>(`/api/admin/skills/${skillId}/relationships`, undefined, "This skill's relationships couldn't be loaded.");
}

export function updateSkillRelationships(skillId: string, impliesSkills: string[]): Promise<Skill> {
  return request<Skill>(`/api/admin/skills/${skillId}/relationships`, jsonBody({ impliesSkills }, "PUT"), "The relationships weren't saved.");
}

export async function deleteSkill(skillId: string): Promise<void> {
  await request<void>(`/api/admin/skills/${skillId}`, { method: "DELETE" }, "The skill wasn't deleted.");
}
