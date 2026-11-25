import { jsonBody, request, uploadWithProgress } from "./http";
import type { Skill } from "./skills";

export interface Course {
  _id: string;
  levelId: { _id: string; name: string } | string;
  title: string;
  description?: string;
  thumbnail?: string;
  order: number;
  price: number;
  isPublished: boolean;
  requiredSkills?: (Skill | string)[];
  grantedSkills?: (Skill | string)[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCoursePayload {
  levelId: string;
  title: string;
  description?: string;
  thumbnail?: string;
  order?: number;
  price?: number;
  requiredSkills?: string[];
  grantedSkills?: string[];
}

export type UpdateCoursePayload = Partial<CreateCoursePayload & { isPublished: boolean }>;

export interface ReorderItem {
  id: string;
  order: number;
}

export function getCourses(levelId?: string): Promise<Course[]> {
  const url = levelId ? `/api/admin/courses?levelId=${encodeURIComponent(levelId)}` : "/api/admin/courses";
  return request<Course[]>(url, undefined, "Courses couldn't be loaded.");
}

export function getCourse(courseId: string): Promise<Course> {
  return request<Course>(`/api/admin/courses/${courseId}`, undefined, "This course couldn't be loaded.");
}

export function createCourse(payload: CreateCoursePayload): Promise<Course> {
  return request<Course>("/api/admin/courses", jsonBody(payload), "The course wasn't created.");
}

export function updateCourse(courseId: string, payload: UpdateCoursePayload): Promise<Course> {
  return request<Course>(`/api/admin/courses/${courseId}`, jsonBody(payload, "PATCH"), "The course wasn't saved.");
}

export async function deleteCourse(courseId: string): Promise<void> {
  await request<void>(`/api/admin/courses/${courseId}`, { method: "DELETE" }, "The course wasn't deleted.");
}

export function toggleCoursePublish(courseId: string): Promise<Course> {
  return request<Course>(`/api/admin/courses/${courseId}/publish`, { method: "PATCH" }, "The course's status wasn't changed.");
}

export async function reorderCourses(items: ReorderItem[]): Promise<void> {
  await request<void>("/api/admin/courses/reorder", jsonBody({ items }, "PATCH"), "The new order wasn't saved.");
}

export function uploadCourseThumbnail(courseId: string, file: File, onProgress?: (percent: number) => void): Promise<Course> {
  const formData = new FormData();
  formData.append("file", file);
  return uploadWithProgress<Course>(`/api/admin/courses/${courseId}/thumbnail`, formData, onProgress, "The thumbnail didn't upload.");
}
