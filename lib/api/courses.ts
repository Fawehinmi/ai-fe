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

export async function getCourses(levelId?: string): Promise<Course[]> {
  const url = levelId
    ? `/api/admin/courses?levelId=${levelId}`
    : `/api/admin/courses`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch courses");
  return res.json();
}

export async function getCourse(courseId: string): Promise<Course> {
  const res = await fetch(`/api/admin/courses/${courseId}`);
  if (!res.ok) throw new Error("Failed to fetch course");
  return res.json();
}

export async function createCourse(payload: CreateCoursePayload): Promise<Course> {
  const res = await fetch("/api/admin/courses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to create course");
  }
  return res.json();
}

export async function updateCourse(
  courseId: string,
  payload: UpdateCoursePayload
): Promise<Course> {
  const res = await fetch(`/api/admin/courses/${courseId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to update course");
  }
  return res.json();
}

export async function deleteCourse(courseId: string): Promise<void> {
  const res = await fetch(`/api/admin/courses/${courseId}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete course");
}

export async function toggleCoursePublish(courseId: string): Promise<Course> {
  const res = await fetch(`/api/admin/courses/${courseId}/publish`, { method: "PATCH" });
  if (!res.ok) throw new Error("Failed to toggle publish status");
  return res.json();
}

export async function reorderCourses(items: ReorderItem[]): Promise<void> {
  const res = await fetch("/api/admin/courses/reorder", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
  if (!res.ok) throw new Error("Failed to reorder courses");
}

export async function uploadCourseThumbnail(
  courseId: string,
  file: File,
  onProgress?: (pct: number) => void
): Promise<Course> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/admin/courses/${courseId}/thumbnail`);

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
