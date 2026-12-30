import { jsonBody, request, uploadWithProgress } from "./http";

export type ContentType = "video" | "text" | "file" | "pdf" | "slides" | "coding" | "lab" | "link" | "project";

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  video: "Video",
  text: "Reading",
  pdf: "PDF notes",
  slides: "Slides",
  coding: "Coding exercise",
  lab: "Practical guide",
  link: "External link",
  project: "Project brief",
  file: "File",
};

export const CONTENT_TYPE_DESCRIPTIONS: Record<ContentType, string> = {
  video: "Upload a video, or link one from YouTube, Vimeo, Loom or Google Drive.",
  text: "A written lesson with headings, code and images.",
  pdf: "Lecture notes as a PDF that learners read in the page or download.",
  slides: "A slide deck as a PDF or PowerPoint file.",
  coding: "Instructions, a starter notebook or Colab link, and a solution learners can reveal.",
  lab: "Instructions for a hands-on practical, with a guide to download.",
  link: "Send learners to a resource on another website.",
  project: "A project brief. Submissions and grading come with assessments.",
  file: "A file to download.",
};

/** Types offered when creating a lesson. "file" stays for older lessons. */
export const NEW_LESSON_TYPES: ContentType[] = ["video", "text", "pdf", "slides", "coding", "lab", "link", "project"];

export type AttachmentKind = "dataset" | "code" | "notes" | "slides" | "lab_manual" | "other";

export const ATTACHMENT_KIND_LABELS: Record<AttachmentKind, string> = {
  dataset: "Dataset",
  code: "Code",
  notes: "Notes",
  slides: "Slides",
  lab_manual: "Practical guide",
  other: "File",
};

export interface LessonAttachment {
  _id: string;
  title: string;
  url: string;
  kind: AttachmentKind;
  sizeBytes?: number;
  format?: string;
}

export interface Lesson {
  _id: string;
  sectionId: string;
  courseId: string;
  title: string;
  order: number;
  contentType: ContentType;
  videoUrl?: string;
  videoDuration?: number;
  embedUrl?: string;
  textContent?: string;
  fileUrl?: string;
  fileName?: string;
  externalUrl?: string;
  starterUrl?: string;
  /** Staff only */
  solutionContent?: string;
  solutionUrl?: string;
  attachments?: LessonAttachment[];
  isFree: boolean;
  isPublished: boolean;
  estimatedDuration?: number;
  assessmentId?: string;
  /** Learners: whether a solution can be revealed */
  hasSolution?: boolean;
  /** Learners: content left out because they can't open it yet */
  contentLocked?: boolean;
  /** Learners in a cohort: when this lesson's week opens */
  opensAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLessonPayload {
  title: string;
  contentType: ContentType;
  courseId?: string;
  order?: number;
  estimatedDuration?: number;
  isFree?: boolean;
}

export interface UpdateLessonPayload {
  title?: string;
  contentType?: ContentType;
  videoUrl?: string;
  videoDuration?: number;
  embedUrl?: string;
  textContent?: string;
  fileUrl?: string;
  fileName?: string;
  externalUrl?: string;
  starterUrl?: string;
  solutionContent?: string;
  solutionUrl?: string;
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

export function addLessonAttachment(
  lessonId: string,
  attachment: { title: string; url: string; kind?: AttachmentKind; sizeBytes?: number; format?: string }
): Promise<Lesson> {
  return request<Lesson>(`/api/admin/lessons/${lessonId}/attachments`, jsonBody(attachment), "The file wasn't added.");
}

export function updateLessonAttachment(lessonId: string, attachmentId: string, changes: { title?: string; kind?: AttachmentKind }): Promise<Lesson> {
  return request<Lesson>(`/api/admin/lessons/${lessonId}/attachments/${attachmentId}`, jsonBody(changes, "PATCH"), "The file wasn't saved.");
}

export function removeLessonAttachment(lessonId: string, attachmentId: string): Promise<Lesson> {
  return request<Lesson>(`/api/admin/lessons/${lessonId}/attachments/${attachmentId}`, { method: "DELETE" }, "The file wasn't removed.");
}

/** Learners: the solution to a coding exercise */
export function getLessonSolution(lessonId: string): Promise<{ solutionContent: string; solutionUrl: string }> {
  return request<{ solutionContent: string; solutionUrl: string }>(
    `/api/student/lesson-solutions/${lessonId}`,
    undefined,
    "The solution couldn't be loaded."
  );
}

/** Older server-side upload, kept for compatibility. New screens use lib/upload.ts. */
export function uploadLessonFile(lessonId: string, file: File, type: "video" | "file", onProgress?: (percent: number) => void): Promise<Lesson> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", type);
  return uploadWithProgress<Lesson>(`/api/admin/lessons/${lessonId}/upload`, formData, onProgress, "The file didn't upload.");
}
