import { jsonBody, request, uploadWithProgress } from "./http";

export type ContentType = "video" | "text" | "file";

export interface Lesson {
  _id: string;
  sectionId: string;
  courseId: string;
  title: string;
  order: number;
  contentType: ContentType;
  videoUrl?: string;
  videoDuration?: number;
  textContent?: string;
  fileUrl?: string;
  isFree: boolean;
  isPublished: boolean;
  estimatedDuration?: number;
  assessmentId?: string;
  /** Set when the learner isn't enrolled and the content was left out */
  contentLocked?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLessonPayload {
  title: string;
  contentType: ContentType;
  courseId: string;
  order?: number;
  estimatedDuration?: number;
  isFree?: boolean;
  textContent?: string;
  videoUrl?: string;
  fileUrl?: string;
}

export interface UpdateLessonPayload {
  title?: string;
  contentType?: ContentType;
  videoUrl?: string;
  videoDuration?: number;
  textContent?: string;
  fileUrl?: string;
  isFree?: boolean;
  isPublished?: boolean;
  order?: number;
  estimatedDuration?: number;
}

export interface ReorderItem {
  id: string;
  order: number;
}

export function getLessons(sectionId: string): Promise<Lesson[]> {
  return request<Lesson[]>(`/api/admin/sections/${sectionId}/lessons`, undefined, "Lessons couldn't be loaded.");
}

export function getLesson(lessonId: string): Promise<Lesson> {
  return request<Lesson>(`/api/admin/lessons/${lessonId}`, undefined, "This lesson couldn't be loaded.");
}

export function createLesson(sectionId: string, payload: CreateLessonPayload): Promise<Lesson> {
  return request<Lesson>(`/api/admin/sections/${sectionId}/lessons`, jsonBody(payload), "The lesson wasn't created.");
}

export function updateLesson(lessonId: string, payload: UpdateLessonPayload): Promise<Lesson> {
  return request<Lesson>(`/api/admin/lessons/${lessonId}`, jsonBody(payload, "PATCH"), "The lesson wasn't saved.");
}

export async function deleteLesson(lessonId: string): Promise<void> {
  await request<void>(`/api/admin/lessons/${lessonId}`, { method: "DELETE" }, "The lesson wasn't deleted.");
}

export async function reorderLessons(sectionId: string, items: ReorderItem[]): Promise<void> {
  await request<void>(`/api/admin/sections/${sectionId}/lessons/reorder`, jsonBody({ items }, "PATCH"), "The new order wasn't saved.");
}

export function uploadLessonFile(
  lessonId: string,
  file: File,
  type: "video" | "file",
  onProgress?: (percent: number) => void
): Promise<Lesson> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", type);
  return uploadWithProgress<Lesson>(`/api/admin/lessons/${lessonId}/upload`, formData, onProgress, "The file didn't upload.");
}
