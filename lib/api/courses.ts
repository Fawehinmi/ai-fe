import type { PersonRef } from "./cohorts";
import { jsonBody, request, uploadWithProgress } from "./http";
import type { ProgrammeLevel } from "./programmes";
import type { Skill } from "./skills";

export { setCourseInstructors, setCoursePlacement } from "./course-placement";

/** What the signed-in staff member may do with a course */
export type CourseAccess = "admin" | "coordinator" | "instructor";

export interface CourseProgrammeRef {
  _id: string;
  title: string;
  slug: string;
  levels?: ProgrammeLevel[];
}

export interface Course {
  _id: string;
  /** Difficulty (Beginner, Intermediate, Advanced) */
  levelId: { _id: string; name: string } | string;
  title: string;
  description?: string;
  thumbnail?: string;
  order: number;
  price: number;
  isPublished: boolean;
  /** Only students of the course's programme can take it */
  programmeOnly?: boolean;
  requiredSkills?: (Skill | string)[];
  grantedSkills?: (Skill | string)[];
  programmeId?: CourseProgrammeRef | string | null;
  programmeLevelId?: string | null;
  instructors?: (PersonRef | string)[];
  /** Only on single-course responses to staff */
  viewerAccess?: CourseAccess;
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
  programmeId?: string;
  programmeLevelId?: string;
}

export interface UpdateCoursePayload {
  levelId?: string;
  title?: string;
  description?: string;
  thumbnail?: string;
  order?: number;
  price?: number;
  isPublished?: boolean;
  programmeOnly?: boolean;
  requiredSkills?: string[];
  grantedSkills?: string[];
}

export interface ReorderItem {
  id: string;
  order: number;
}

export function courseProgramme(course: Pick<Course, "programmeId">): CourseProgrammeRef | null {
  return typeof course.programmeId === "object" && course.programmeId ? course.programmeId : null;
}

export function courseProgrammeLevelName(course: Pick<Course, "programmeId" | "programmeLevelId">): string | null {
  const programme = courseProgramme(course);
  if (!programme || !course.programmeLevelId) return null;
  return programme.levels?.find((level) => level._id === course.programmeLevelId)?.name ?? null;
}

export function difficultyName(course: Pick<Course, "levelId">): string | null {
  return typeof course.levelId === "object" && course.levelId ? course.levelId.name : null;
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
