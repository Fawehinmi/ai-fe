import type { GradeCategory } from "./activities";
import { request } from "./http";

export type CellStatus = "graded" | "pending" | "returned" | "missing" | "none";
export type LearnerStatus = "on_track" | "at_risk" | "passed" | "failed";

export const LEARNER_STATUS_LABELS: Record<LearnerStatus, string> = {
  on_track: "On track",
  at_risk: "At risk",
  passed: "Passed",
  failed: "Not passed",
};

export const CELL_STATUS_LABELS: Record<CellStatus, string> = {
  graded: "Graded",
  pending: "Waiting for marking",
  returned: "Returned for changes",
  missing: "Missed",
  none: "Not handed in",
};

export interface GradeColumn {
  id: string;
  source: "activity" | "lesson_quiz";
  title: string;
  kind: string;
  category: GradeCategory;
  maxPoints: number;
  passPercent: number;
  isRequired: boolean;
}

export interface GradeCell {
  status: CellStatus;
  percent: number | null;
  late?: boolean;
  dueAt?: string | null;
}

export interface GradebookRow {
  userId: string;
  name: string;
  email: string;
  studentId: string | null;
  cohortName: string | null;
  track: "cohort" | "self_paced" | "single_course";
  cells: Record<string, GradeCell>;
  categories: Record<GradeCategory, number | null>;
  grade: number | null;
  status: LearnerStatus;
}

export interface Gradebook {
  course: { _id: string; title: string };
  grading: { weights: Record<GradeCategory, number>; passMark: number };
  cohorts: { _id: string; name: string; startDate: string }[];
  columns: GradeColumn[];
  rows: GradebookRow[];
  summary: { learners: number; average: number | null; atRisk: number; passed: number };
}

export interface MyCourseGradeSummary {
  course: { _id: string; title: string; slug?: string; thumbnail?: string | null };
  grade: number | null;
  status: LearnerStatus;
  passMark: number;
  graded: number;
  total: number;
  pending: number;
  nextDue: { id: string; title: string; cell: GradeCell } | null;
}

export interface MyCourseGrades {
  course: { _id: string; title: string };
  grading: { weights: Record<GradeCategory, number>; passMark: number };
  track: "cohort" | "self_paced" | "single_course";
  categories: Record<GradeCategory, number | null>;
  grade: number | null;
  status: LearnerStatus;
  items: { id: string; source: "activity" | "lesson_quiz"; title: string; kind: string; category: GradeCategory; isRequired: boolean; passPercent: number; cell: GradeCell }[];
}

export function getGradebook(courseId: string, cohortId?: string): Promise<Gradebook> {
  return request<Gradebook>(
    `/api/admin/gradebook/courses/${courseId}${cohortId ? `?cohortId=${cohortId}` : ""}`,
    undefined,
    "The gradebook couldn't be loaded."
  );
}

export function getMyGrades(): Promise<MyCourseGradeSummary[]> {
  return request<MyCourseGradeSummary[]>("/api/grades", undefined, "Your grades couldn't be loaded.");
}

export function getMyCourseGrades(courseId: string): Promise<MyCourseGrades> {
  return request<MyCourseGrades>(`/api/grades/courses/${courseId}`, undefined, "Your grades couldn't be loaded.");
}

/** Text for one cell, used on screen and in the CSV */
export function cellText(cell: GradeCell | undefined): string {
  if (!cell) return "";
  if (cell.status === "graded" || cell.status === "missing") return `${cell.percent ?? 0}%`;
  if (cell.status === "pending") return "Waiting";
  if (cell.status === "returned") return "Returned";
  return "";
}
