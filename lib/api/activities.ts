import { jsonBody, request } from "./http";

export type ActivityKind = "quiz" | "timed_test" | "final_exam" | "assignment" | "coding" | "lab_report" | "project";
export type GradeCategory = "quizzes" | "assignments" | "project" | "exam";
export type QuestionKind = "single_choice" | "multiple_choice" | "true_false" | "fill_gap" | "short_answer" | "long_answer";
export type RevealPolicy = "after_submit" | "after_close" | "never";

export const QUESTION_ACTIVITY_KINDS: ActivityKind[] = ["quiz", "timed_test", "final_exam"];
export const ACTIVITY_KINDS: ActivityKind[] = ["quiz", "timed_test", "final_exam", "assignment", "coding", "lab_report", "project"];

export function isQuestionActivity(kind: ActivityKind): boolean {
  return QUESTION_ACTIVITY_KINDS.includes(kind);
}

export const ACTIVITY_KIND_LABELS: Record<ActivityKind, string> = {
  quiz: "Quiz",
  timed_test: "Timed test",
  final_exam: "Final exam",
  assignment: "Assignment",
  coding: "Coding assignment",
  lab_report: "Practical report",
  project: "Project",
};

export const ACTIVITY_KIND_DESCRIPTIONS: Record<ActivityKind, string> = {
  quiz: "Short check, marked automatically. Learners can retry unless you limit attempts.",
  timed_test: "Questions with a time limit and one attempt by default.",
  final_exam: "Timed, one attempt, answers shown after the due date. Required to pass.",
  assignment: "Written work handed in as a document or text, marked by an instructor.",
  coding: "Python files, notebooks or a GitHub link, marked by an instructor.",
  lab_report: "Reports and photos of hardware work, marked by an instructor.",
  project: "A larger piece with a rubric. Self-paced learners are reviewed by two classmates.",
};

export const CATEGORY_LABELS: Record<GradeCategory, string> = {
  quizzes: "Quizzes and tests",
  assignments: "Assignments",
  project: "Project",
  exam: "Final exam",
};
export const CATEGORIES: GradeCategory[] = ["quizzes", "assignments", "project", "exam"];

export const QUESTION_KIND_LABELS: Record<QuestionKind, string> = {
  single_choice: "One correct answer",
  multiple_choice: "Several correct answers",
  true_false: "True or false",
  fill_gap: "Fill in the gap",
  short_answer: "Short answer",
  long_answer: "Long written answer",
};

export const REVEAL_LABELS: Record<RevealPolicy, string> = {
  after_submit: "Right after handing in",
  after_close: "After the due date",
  never: "Never",
};

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface ActivityQuestion {
  _id: string;
  type: QuestionKind;
  text: string;
  options: QuestionOption[];
  acceptedAnswers: string[];
  keywords: string[];
  points: number;
  explanation: string;
}

export interface RubricLevel {
  label: string;
  points: number;
  description: string;
}

export interface RubricCriterion {
  _id?: string;
  title: string;
  description: string;
  maxPoints: number;
  levels: RubricLevel[];
}

export interface SubmissionSettings {
  allowFiles: boolean;
  allowLinks: boolean;
  allowText: boolean;
  acceptedFormats: string[];
  maxFiles: number;
}

export interface LatePolicy {
  allowLate: boolean;
  penaltyPerDay: number;
  maxPenalty: number;
}

export interface Activity {
  _id: string;
  courseId: string;
  sectionId: string;
  lessonId?: string | null;
  title: string;
  instructions: string;
  kind: ActivityKind;
  category: GradeCategory;
  order: number;
  isPublished: boolean;
  isRequired: boolean;
  maxPoints: number;
  passPercent: number;
  questions: ActivityQuestion[];
  timeLimitMinutes?: number | null;
  maxAttempts: number;
  shuffleQuestions: boolean;
  revealAnswers: RevealPolicy;
  opensWeek?: number | null;
  dueWeek?: number | null;
  dueDayOffset: number;
  dueTime: string;
  submission: SubmissionSettings;
  rubric: RubricCriterion[];
  latePolicy: LatePolicy;
  allowResubmission: boolean;
  selfPacedPeerReview: boolean;
  holdGrades: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityInput {
  title?: string;
  sectionId?: string;
  lessonId?: string | null;
  instructions?: string;
  category?: GradeCategory;
  isRequired?: boolean;
  maxPoints?: number;
  passPercent?: number;
  timeLimitMinutes?: number | null;
  maxAttempts?: number;
  shuffleQuestions?: boolean;
  revealAnswers?: RevealPolicy;
  opensWeek?: number | null;
  dueWeek?: number | null;
  dueDayOffset?: number;
  dueTime?: string;
  submission?: Partial<SubmissionSettings>;
  latePolicy?: Partial<LatePolicy>;
  allowResubmission?: boolean;
  selfPacedPeerReview?: boolean;
  holdGrades?: boolean;
}

export interface QuestionInput {
  type: QuestionKind;
  text: string;
  options?: QuestionOption[];
  acceptedAnswers?: string[];
  keywords?: string[];
  points?: number;
  explanation?: string;
}

export interface CourseGrading {
  weights: Record<GradeCategory, number>;
  passMark: number;
  usingDefaults: boolean;
}

export interface CourseSection {
  _id: string;
  title: string;
  order: number;
  weekNumber?: number | null;
}

/** "Due week 3, day 5 at 23:59" */
export function scheduleSummary(activity: Pick<Activity, "opensWeek" | "dueWeek" | "dueDayOffset" | "dueTime">): string {
  const parts: string[] = [];
  if (activity.opensWeek) parts.push(`opens week ${activity.opensWeek}`);
  if (activity.dueWeek) parts.push(`due week ${activity.dueWeek}, day ${activity.dueDayOffset + 1} at ${activity.dueTime}`);
  if (!parts.length) return "No deadline";
  const text = parts.join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// ---------------------------------------------------------------- Course structure

export function getCourseBasics(courseId: string): Promise<{ _id: string; title: string; programmeId?: unknown }> {
  return request(`/api/admin/courses/${courseId}`, undefined, "This course couldn't be loaded.");
}

export function getCourseSections(courseId: string): Promise<CourseSection[]> {
  return request<CourseSection[]>(`/api/admin/courses/${courseId}/sections`, undefined, "The modules couldn't be loaded.");
}

// ---------------------------------------------------------------- Activities

export function listActivities(courseId: string): Promise<Activity[]> {
  return request<Activity[]>(`/api/admin/activities?courseId=${courseId}`, undefined, "Activities couldn't be loaded.");
}

export function getActivity(id: string): Promise<Activity> {
  return request<Activity>(`/api/admin/activities/${id}`, undefined, "This activity couldn't be loaded.");
}

export function createActivity(input: ActivityInput & { sectionId: string; title: string; kind: ActivityKind }): Promise<Activity> {
  return request<Activity>("/api/admin/activities", jsonBody(input), "The activity wasn't created.");
}

export function updateActivity(id: string, input: ActivityInput): Promise<Activity> {
  return request<Activity>(`/api/admin/activities/${id}`, jsonBody(input, "PATCH"), "The activity wasn't saved.");
}

export function togglePublishActivity(id: string): Promise<Activity> {
  return request<Activity>(`/api/admin/activities/${id}/publish`, { method: "PATCH" }, "The activity wasn't updated.");
}

export async function deleteActivity(id: string): Promise<void> {
  await request<void>(`/api/admin/activities/${id}`, { method: "DELETE" }, "The activity wasn't deleted.");
}

export async function reorderActivities(sectionId: string, ids: string[]): Promise<void> {
  await request<void>(`/api/admin/activities/sections/${sectionId}/reorder`, jsonBody({ ids }, "PATCH"), "The new order wasn't saved.");
}

export function addQuestion(id: string, input: QuestionInput): Promise<Activity> {
  return request<Activity>(`/api/admin/activities/${id}/questions`, jsonBody(input), "The question wasn't added.");
}

export function updateQuestion(id: string, questionId: string, input: QuestionInput): Promise<Activity> {
  return request<Activity>(`/api/admin/activities/${id}/questions/${questionId}`, jsonBody(input, "PUT"), "The question wasn't saved.");
}

export function removeQuestion(id: string, questionId: string): Promise<Activity> {
  return request<Activity>(`/api/admin/activities/${id}/questions/${questionId}`, { method: "DELETE" }, "The question wasn't removed.");
}

export function reorderQuestions(id: string, ids: string[]): Promise<Activity> {
  return request<Activity>(`/api/admin/activities/${id}/questions/reorder`, jsonBody({ ids }, "PATCH"), "The new order wasn't saved.");
}

export function saveRubric(id: string, criteria: RubricCriterion[]): Promise<Activity> {
  return request<Activity>(`/api/admin/activities/${id}/rubric`, jsonBody({ criteria }, "PUT"), "The rubric wasn't saved.");
}

// ---------------------------------------------------------------- Course grade settings

export function getCourseGrading(courseId: string): Promise<CourseGrading> {
  return request<CourseGrading>(`/api/admin/activities/courses/${courseId}/grading`, undefined, "Grade settings couldn't be loaded.");
}

export function saveCourseGrading(courseId: string, input: { weights: Record<GradeCategory, number>; passMark: number }): Promise<CourseGrading> {
  return request<CourseGrading>(`/api/admin/activities/courses/${courseId}/grading`, jsonBody(input, "PUT"), "Grade settings weren't saved.");
}

export function resetCourseGrading(courseId: string): Promise<CourseGrading> {
  return request<CourseGrading>(`/api/admin/activities/courses/${courseId}/grading`, { method: "DELETE" }, "Grade settings weren't reset.");
}
