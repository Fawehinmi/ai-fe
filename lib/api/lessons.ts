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

export async function getLessons(sectionId: string): Promise<Lesson[]> {
  const res = await fetch(`/api/admin/sections/${sectionId}/lessons`);
  if (!res.ok) throw new Error("Failed to fetch lessons");
  return res.json();
}

export async function getLesson(lessonId: string): Promise<Lesson> {
  const res = await fetch(`/api/admin/lessons/${lessonId}`);
  if (!res.ok) throw new Error("Failed to fetch lesson");
  return res.json();
}

export async function createLesson(
  sectionId: string,
  payload: CreateLessonPayload
): Promise<Lesson> {
  const res = await fetch(`/api/admin/sections/${sectionId}/lessons`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to create lesson");
  }
  return res.json();
}

export async function updateLesson(
  lessonId: string,
  payload: UpdateLessonPayload
): Promise<Lesson> {
  const res = await fetch(`/api/admin/lessons/${lessonId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to update lesson");
  }
  return res.json();
}

export async function deleteLesson(lessonId: string): Promise<void> {
  const res = await fetch(`/api/admin/lessons/${lessonId}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete lesson");
}

export async function reorderLessons(
  sectionId: string,
  items: ReorderItem[]
): Promise<void> {
  const res = await fetch(`/api/admin/sections/${sectionId}/lessons/reorder`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
  if (!res.ok) throw new Error("Failed to reorder lessons");
}

export async function uploadLessonFile(
  lessonId: string,
  file: File,
  type: "video" | "file",
  onProgress?: (pct: number) => void
): Promise<Lesson> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/admin/lessons/${lessonId}/upload`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        reject(new Error("Upload failed"));
      }
    };

    xhr.onerror = () => reject(new Error("Upload failed"));
    xhr.send(formData);
  });
}
