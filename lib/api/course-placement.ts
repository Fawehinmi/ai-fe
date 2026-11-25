import { jsonBody, request } from "./http";

/** Puts a course in a programme level, or makes it standalone (both null). */
export function setCoursePlacement(courseId: string, payload: { programmeId: string | null; programmeLevelId: string | null }): Promise<unknown> {
  return request<unknown>(`/api/admin/courses/${courseId}/placement`, jsonBody(payload, "PATCH"), "The course wasn't moved.");
}

export function setCourseInstructors(courseId: string, userIds: string[]): Promise<unknown> {
  return request<unknown>(`/api/admin/courses/${courseId}/instructors`, jsonBody({ userIds }, "PUT"), "The instructors weren't saved.");
}
