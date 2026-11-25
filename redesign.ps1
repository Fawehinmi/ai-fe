# AI-BBI - Phase 0, frontend script 2 of 2: clear error messages, pending payments
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path -LiteralPath (Join-Path $root "app")) -or -not (Test-Path -LiteralPath (Join-Path $root "package.json"))) { throw "Run this from your FRONTEND project root (the folder with the app folder and package.json)." }
$utf8 = New-Object System.Text.UTF8Encoding $false
function Write-ProjectFile([string]$RelativePath, [string]$Content) {
  $full = [System.IO.Path]::Combine($root, $RelativePath)
  [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($full)) | Out-Null
  [System.IO.File]::WriteAllText($full, ($Content -replace "`r`n", "`n") + "`n", $utf8)
  Write-Host "  wrote $RelativePath"
}
Write-Host "Phase 0 frontend 2: clear error messages, pending payments"

Write-ProjectFile "lib/api/http.ts" @'
/**
 * Shared helpers for calling the app's own /api routes from the browser.
 * - Errors carry the server's own message, so error modals say what actually went wrong.
 * - A 401 means the session ended: the user goes to sign-in and comes back afterwards.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

const NETWORK_MESSAGE = "Couldn't reach the server. Check your connection and try again.";
const SESSION_MESSAGE = "Your session has ended. Sign in again.";
const SERVER_MESSAGE = "The server couldn't complete this. Try again in a minute.";
const GENERIC_MESSAGES = new Set(["Bad Request", "Unauthorized", "Forbidden", "Forbidden resource", "Not Found", "Internal Server Error"]);

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Picks the most useful message from an error response. */
export function errorMessageFor(status: number, body: unknown, fallback: string): string {
  if (status >= 500 && status !== 503) return SERVER_MESSAGE;
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    const message = record.message ?? record.error;
    if (Array.isArray(message)) {
      const parts = message.filter((part): part is string => typeof part === "string").map(capitalize);
      if (parts.length) return parts.join(". ");
    }
    if (typeof message === "string" && message.trim() && !GENERIC_MESSAGES.has(message)) {
      return capitalize(message);
    }
  }
  return fallback;
}

/** Sends the user to sign-in and brings them back to this page afterwards. */
export function redirectToSignIn(): void {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/signin")) return;
  const back = window.location.pathname + window.location.search;
  window.location.href = `/signin?expired=1&callbackUrl=${encodeURIComponent(back)}`;
}

/** fetch() for our API routes: parses JSON and throws ApiError with a readable message. */
export async function request<T>(url: string, init?: RequestInit, fallback = "That didn't work. Try again."): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new ApiError(NETWORK_MESSAGE, 0);
  }

  if (res.status === 401) {
    redirectToSignIn();
    throw new ApiError(SESSION_MESSAGE, 401);
  }

  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!res.ok) {
    throw new ApiError(errorMessageFor(res.status, body, fallback), res.status, body);
  }
  return body as T;
}

/** Like request(), but returns null when the thing doesn't exist (404). */
export async function requestOrNull<T>(url: string, init?: RequestInit, fallback?: string): Promise<T | null> {
  try {
    return await request<T>(url, init, fallback);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Request options for sending JSON. */
export function jsonBody(body: unknown, method: "POST" | "PATCH" | "PUT" | "DELETE" = "POST"): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

/** File upload with progress, using the same error handling as request(). */
export function uploadWithProgress<T>(
  url: string,
  formData: FormData,
  onProgress?: (percent: number) => void,
  fallback = "The upload didn't finish."
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) onProgress(Math.round((event.loaded / event.total) * 100));
    };

    xhr.onload = () => {
      let body: unknown = null;
      try {
        body = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        body = null;
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(body as T);
        return;
      }
      if (xhr.status === 401) {
        redirectToSignIn();
        reject(new ApiError(SESSION_MESSAGE, 401));
        return;
      }
      if (xhr.status === 413) {
        reject(new ApiError("This file is too large to upload.", 413));
        return;
      }
      reject(new ApiError(errorMessageFor(xhr.status, body, fallback), xhr.status, body));
    };

    xhr.onerror = () => reject(new ApiError(NETWORK_MESSAGE, 0));
    xhr.send(formData);
  });
}
'@

Write-ProjectFile "lib/api/assessments.ts" @'
import { jsonBody, request, requestOrNull } from "./http";

export type AssessmentType = "quiz" | "assignment";

export interface Assessment {
  _id: string;
  lessonId: string;
  courseId: string;
  type: AssessmentType;
  title: string;
  instructions?: string;
  questions: any[];
  passMark: number;
  isRequired: boolean;
  dueInDays?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssessmentPayload {
  courseId: string;
  type: AssessmentType;
  title: string;
  instructions?: string;
  passMark?: number;
  isRequired?: boolean;
  dueInDays?: number;
}

export interface UpdateAssessmentPayload {
  type?: AssessmentType;
  title?: string;
  instructions?: string;
  passMark?: number;
  isRequired?: boolean;
  dueInDays?: number;
}

export function getAssessment(lessonId: string): Promise<Assessment | null> {
  return requestOrNull<Assessment>(`/api/admin/lessons/${lessonId}/assessment`, undefined, "The quiz couldn't be loaded.");
}

export function createAssessment(lessonId: string, payload: CreateAssessmentPayload): Promise<Assessment> {
  return request<Assessment>(`/api/admin/lessons/${lessonId}/assessment`, jsonBody(payload), "The quiz wasn't added.");
}

export function updateAssessment(assessmentId: string, payload: UpdateAssessmentPayload): Promise<Assessment> {
  return request<Assessment>(`/api/admin/assessments/${assessmentId}`, jsonBody(payload, "PATCH"), "The quiz settings weren't saved.");
}

export async function deleteAssessment(assessmentId: string): Promise<void> {
  await request<void>(`/api/admin/assessments/${assessmentId}`, { method: "DELETE" }, "The quiz wasn't deleted.");
}

export function addQuestionsToAssessment(assessmentId: string, questionIds: string[]): Promise<Assessment> {
  return request<Assessment>(`/api/admin/assessments/${assessmentId}/questions/add`, jsonBody({ questionIds }), "The questions weren't added.");
}

export function removeQuestionFromAssessment(assessmentId: string, questionId: string): Promise<Assessment> {
  return request<Assessment>(
    `/api/admin/assessments/${assessmentId}/questions/${questionId}`,
    { method: "DELETE" },
    "The question wasn't removed."
  );
}
'@

Write-ProjectFile "lib/api/courses.ts" @'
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
'@

Write-ProjectFile "lib/api/learner-levels.ts" @'
import { jsonBody, request } from "./http";

export interface LearnerLevel {
  _id: string;
  name: string;
  description: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLevelPayload {
  name: string;
  description: string;
  order: number;
  isActive?: boolean;
}

export type UpdateLevelPayload = Partial<CreateLevelPayload>;

export function getLevels(): Promise<LearnerLevel[]> {
  return request<LearnerLevel[]>("/api/admin/levels", undefined, "Levels couldn't be loaded.");
}

export function getLevel(id: string): Promise<LearnerLevel> {
  return request<LearnerLevel>(`/api/admin/levels/${id}`, undefined, "This level couldn't be loaded.");
}

export function createLevel(payload: CreateLevelPayload): Promise<LearnerLevel> {
  return request<LearnerLevel>("/api/admin/levels", jsonBody(payload), "The level wasn't created.");
}

export function updateLevel(id: string, payload: UpdateLevelPayload): Promise<LearnerLevel> {
  return request<LearnerLevel>(`/api/admin/levels/${id}`, jsonBody(payload, "PATCH"), "The level wasn't saved.");
}

export async function deleteLevel(id: string): Promise<void> {
  await request<void>(`/api/admin/levels/${id}`, { method: "DELETE" }, "The level wasn't deleted.");
}
'@

Write-ProjectFile "lib/api/lessons.ts" @'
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
'@

Write-ProjectFile "lib/api/payments.ts" @'
import { request } from "./http";

export type PaymentStatus = "pending" | "success" | "failed";

export interface AdminPayment {
  _id: string;
  userId: { _id: string; email?: string; firstName?: string; lastName?: string } | string;
  courseId: { _id: string; title?: string; thumbnail?: string } | string;
  type: string;
  reference: string;
  amount: number;
  status: PaymentStatus | string;
  createdAt: string;
  paidAt?: string;
}

export function getAllPayments(): Promise<AdminPayment[]> {
  return request<AdminPayment[]>("/api/admin/payments", undefined, "Payments couldn't be loaded.");
}
'@

Write-ProjectFile "lib/api/placement-questions.ts" @'
import { jsonBody, request } from "./http";

export type QuestionType = "multiple_choice" | "fill_in_the_gap";
export type GradingStrategy = "exact" | "fuzzy" | "ai";

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface PlacementQuestion {
  _id: string;
  levelId: string;
  questionText: string;
  questionType: QuestionType;
  options: QuestionOption[];
  correctAnswer?: string;
  gradingStrategy: GradingStrategy;
  explanation?: string;
  difficultyEstimate: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuestionPayload {
  levelId: string;
  questionText: string;
  questionType: QuestionType;
  options?: QuestionOption[];
  correctAnswer?: string;
  gradingStrategy?: GradingStrategy;
  explanation?: string;
  difficultyEstimate?: number;
  isActive?: boolean;
}

export type UpdateQuestionPayload = Partial<Omit<CreateQuestionPayload, "levelId">>;

export interface GenerateQuestionsPayload {
  levelId: string;
  count: number;
  questionTypes: QuestionType[];
}

export function getQuestions(levelId: string): Promise<PlacementQuestion[]> {
  return request<PlacementQuestion[]>(
    `/api/admin/placement-questions?levelId=${encodeURIComponent(levelId)}`,
    undefined,
    "Questions couldn't be loaded."
  );
}

export function createQuestion(payload: CreateQuestionPayload): Promise<PlacementQuestion> {
  return request<PlacementQuestion>("/api/admin/placement-questions", jsonBody(payload), "The question wasn't created.");
}

export function updateQuestion(id: string, payload: UpdateQuestionPayload): Promise<PlacementQuestion> {
  return request<PlacementQuestion>(`/api/admin/placement-questions/${id}`, jsonBody(payload, "PATCH"), "The question wasn't saved.");
}

export async function deleteQuestion(id: string): Promise<void> {
  await request<void>(`/api/admin/placement-questions/${id}`, { method: "DELETE" }, "The question wasn't deleted.");
}

export function activateQuestion(id: string): Promise<PlacementQuestion> {
  return request<PlacementQuestion>(`/api/admin/placement-questions/${id}/activate`, { method: "PATCH" }, "The question wasn't activated.");
}

export function generateQuestions(payload: GenerateQuestionsPayload): Promise<PlacementQuestion[]> {
  return request<PlacementQuestion[]>("/api/admin/placement-questions/generate", jsonBody(payload), "Questions weren't generated.");
}
'@

Write-ProjectFile "lib/api/quiz.ts" @'
import { ApiError, jsonBody, request, requestOrNull } from "./http";

export interface QuizQuestion {
  _id: string;
  questionText: string;
  questionType: "multiple_choice" | "true_false" | "fill_in_the_gap";
  options?: { id: string; text: string }[];
}

export interface QuizData {
  _id: string;
  lessonId: string;
  courseId: string;
  title: string;
  instructions?: string;
  passMark: number;
  isRequired: boolean;
  questions: QuizQuestion[];
}

export interface QuizAnswerPayload {
  answers: { questionId: string; answer: string }[];
}

export interface QuizAttemptResult {
  attemptId: string;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  passMark: number;
  answers: {
    questionId: string;
    correct: boolean;
    yourAnswer: string;
    correctAnswer: string;
    explanation?: string;
  }[];
}

export interface QuizAttempt {
  _id: string;
  assessmentId: string;
  userId: string;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  submittedAt: string;
}

export function getStudentQuiz(assessmentId: string): Promise<QuizData | null> {
  return requestOrNull<QuizData>(`/api/student/quizzes/${assessmentId}`, undefined, "The quiz couldn't be loaded.");
}

export function submitQuiz(assessmentId: string, payload: QuizAnswerPayload): Promise<QuizAttemptResult> {
  return request<QuizAttemptResult>(`/api/student/quizzes/${assessmentId}/submit`, jsonBody(payload), "Your answers weren't submitted.");
}

/** Past attempts. An empty list if they can't be loaded, so the quiz still opens. */
export async function getQuizAttempts(assessmentId: string): Promise<QuizAttempt[]> {
  try {
    return (await request<QuizAttempt[]>(`/api/student/quizzes/${assessmentId}/attempts`)) ?? [];
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) throw error;
    return [];
  }
}
'@

Write-ProjectFile "lib/api/referral.ts" @'
import { request } from "./http";

export interface Reward {
  _id: string;
  userId: string;
  type: "referral" | "daily_login";
  amount: number;
  description: string;
  referredUserId?: { _id: string; firstName?: string; lastName?: string; email: string } | string;
  status: "pending" | "credited";
  createdAt: string;
}

export interface RewardSummary {
  totalEarned: number;
  rewardCount: number;
  rewards: Reward[];
}

export interface MyProfile {
  referralCode: string | null;
  referralLink: string | null;
  user: {
    email: string;
    firstName?: string;
    lastName?: string;
    role: string;
    streakCount?: number;
    longestStreak?: number;
    lastStreakDate?: string | null;
  };
  rewardSummary: RewardSummary;
}

export function getMyRewards(): Promise<RewardSummary> {
  return request<RewardSummary>("/api/student/rewards", undefined, "Rewards couldn't be loaded.");
}

export function getMyProfile(): Promise<MyProfile> {
  return request<MyProfile>("/api/student/profile", undefined, "Your profile couldn't be loaded.");
}
'@

Write-ProjectFile "lib/api/sections.ts" @'
import { jsonBody, request } from "./http";

export interface Section {
  _id: string;
  courseId: string;
  title: string;
  description?: string;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSectionPayload {
  title: string;
  description?: string;
  order?: number;
}

export type UpdateSectionPayload = Partial<CreateSectionPayload & { isPublished: boolean }>;

export interface ReorderItem {
  id: string;
  order: number;
}

export function getSections(courseId: string): Promise<Section[]> {
  return request<Section[]>(`/api/admin/courses/${courseId}/sections`, undefined, "Sections couldn't be loaded.");
}

export function createSection(courseId: string, payload: CreateSectionPayload): Promise<Section> {
  return request<Section>(`/api/admin/courses/${courseId}/sections`, jsonBody(payload), "The section wasn't added.");
}

export function updateSection(sectionId: string, payload: UpdateSectionPayload): Promise<Section> {
  return request<Section>(`/api/admin/sections/${sectionId}`, jsonBody(payload, "PATCH"), "The section wasn't saved.");
}

export async function deleteSection(sectionId: string): Promise<void> {
  await request<void>(`/api/admin/sections/${sectionId}`, { method: "DELETE" }, "The section wasn't deleted.");
}

export async function reorderSections(courseId: string, items: ReorderItem[]): Promise<void> {
  await request<void>(`/api/admin/courses/${courseId}/sections/reorder`, jsonBody({ items }, "PATCH"), "The new order wasn't saved.");
}
'@

Write-ProjectFile "lib/api/skills.ts" @'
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
'@

Write-ProjectFile "lib/api/streak.ts" @'
import { request } from "./http";

export interface StreakData {
  streakCount: number;
  longestStreak: number;
  lastStreakDate: string | null;
  streakHistory: string[];
  isNewStreakToday?: boolean;
}

/** Current streak for the signed-in learner. */
export function getDailyStreak(): Promise<StreakData> {
  return request<StreakData>("/api/student/streak", undefined, "Your streak couldn't be loaded.");
}

/** Records today's visit and returns the updated streak. */
export function recordDailyStreak(): Promise<StreakData> {
  return request<StreakData>("/api/student/streak", { method: "POST" }, "Your streak couldn't be updated.");
}
'@

Write-ProjectFile "lib/api/student.ts" @'
import { jsonBody, request, requestOrNull } from "./http";

export interface Skill {
  _id: string;
  name: string;
  category: string;
  description?: string;
}

export interface Course {
  _id: string;
  levelId: { _id: string; name: string } | string;
  title: string;
  description?: string;
  thumbnail?: string;
  order: number;
  price: number;
  isPublished: boolean;
  requiredSkills?: Skill[];
  grantedSkills?: Skill[];
  createdAt: string;
  updatedAt: string;
}

export interface CourseWithLockStatus {
  course: Course;
  locked: boolean;
  missingSkills: Skill[];
}

export interface RecommendedCourse {
  course: {
    _id: string;
    title: string;
    description?: string;
    thumbnail?: string;
    levelId: any;
  };
  unlocksSkills: Skill[];
  remainingAfter: Skill[];
}

export interface PrerequisiteChainResult {
  targetCourse: { _id: string; title: string };
  chain: RecommendedCourse[];
  alreadyEligible: boolean;
}

export interface EnrollmentEligibility {
  allowed: boolean;
  missingSkills: Skill[];
}

export interface SkillPlacementQuestion {
  _id: string;
  questionText: string;
  questionType: "multiple_choice" | "fill_in_the_gap";
  options?: { id: string; text: string }[];
  difficultyEstimate: number;
}

export interface SkillPlacementSet {
  skillId: string;
  questions: SkillPlacementQuestion[];
}

export interface SkillPlacementVerdict {
  skillId: string;
  skillName: string;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
}

export interface SkillPlacementResult {
  verdicts: SkillPlacementVerdict[];
  masteredSkillIds: string[];
  failedSkillIds: string[];
}

export interface Enrollment {
  _id: string;
  userId: string;
  courseId: Course | string;
  completedLessons: string[];
  status: "ACTIVE" | "COMPLETED";
  enrolledAt: string;
  progressPercentage: number;
}

export interface Payment {
  _id: string;
  userId: string;
  courseId: { _id: string; title: string; thumbnail?: string } | string;
  type: "course";
  reference: string;
  amount: number;
  status: "success" | "failed" | "pending";
  createdAt: string;
}

// ---------------------------------------------------------------- Skills and catalog

export function getStudentSkills(): Promise<Skill[]> {
  return request<Skill[]>("/api/student/skills", undefined, "Skills couldn't be loaded.");
}

export async function getStudentCourses(levelId?: string): Promise<Course[]> {
  const url = levelId ? `/api/student/courses?levelId=${encodeURIComponent(levelId)}` : "/api/student/courses";
  const data = await request<(Course | CourseWithLockStatus)[]>(url, undefined, "Courses couldn't be loaded.");
  return (data ?? []).map((item) => ("course" in item ? item.course : item));
}

export async function getStudentCoursesWithLockStatus(): Promise<CourseWithLockStatus[]> {
  const data = await request<(Course | CourseWithLockStatus)[]>("/api/student/courses", undefined, "Courses couldn't be loaded.");
  return (data ?? []).map((item) => ("course" in item ? item : { course: item, locked: false, missingSkills: [] }));
}

export function getStudentCourse(courseId: string): Promise<Course> {
  return request<Course>(`/api/student/courses/${courseId}`, undefined, "This course couldn't be loaded.");
}

export function getCoursePrerequisites(courseId: string): Promise<PrerequisiteChainResult> {
  return request<PrerequisiteChainResult>(`/api/student/courses/${courseId}/prerequisites`, undefined, "The unlock path couldn't be loaded.");
}

export function getCourseEligibility(courseId: string): Promise<EnrollmentEligibility> {
  return request<EnrollmentEligibility>(`/api/student/courses/${courseId}/eligibility`, undefined, "Eligibility couldn't be checked.");
}

export function getStudentLevels(): Promise<any[]> {
  return request<any[]>("/api/student/levels", undefined, "Levels couldn't be loaded.");
}

// ---------------------------------------------------------------- Skill check

export function getSkillPlacementQuiz(skillIds: string[]): Promise<SkillPlacementSet[]> {
  return request<SkillPlacementSet[]>(
    `/api/onboarding/test/skills?skillIds=${encodeURIComponent(skillIds.join(","))}`,
    undefined,
    "The skill check couldn't be loaded."
  );
}

export function submitSkillPlacement(payload: {
  results: { skillId: string; answers: { questionId: string; answer: string }[] }[];
}): Promise<SkillPlacementResult> {
  return request<SkillPlacementResult>("/api/onboarding/test/skills/evaluate", jsonBody(payload), "Your answers weren't submitted.");
}

// ---------------------------------------------------------------- Enrolling and paying

export function enrollInCourse(courseId: string): Promise<Enrollment> {
  return request<Enrollment>(`/api/student/enrollments/${courseId}`, { method: "POST" }, "You weren't enrolled.");
}

/** Starts a Paystack checkout. The return address is set on the server. */
export function initializePayment(courseId: string, callbackUrl?: string): Promise<{ authorization_url: string; reference: string }> {
  return request<{ authorization_url: string; reference: string }>(
    `/api/student/enrollments/${courseId}/initialize`,
    jsonBody({ callbackUrl }),
    "The payment page didn't open."
  );
}

export function verifyEnrollment(courseId: string, reference: string): Promise<Enrollment> {
  return request<Enrollment>(`/api/student/enrollments/${courseId}/verify`, jsonBody({ reference }), "Your payment couldn't be confirmed.");
}

export async function getMyEnrollments(): Promise<Enrollment[]> {
  return (await request<Enrollment[]>("/api/student/enrollments", undefined, "Your courses couldn't be loaded.")) ?? [];
}

/** The enrollment for one course, or null when not enrolled. */
export function getMyEnrollment(courseId: string): Promise<Enrollment | null> {
  return requestOrNull<Enrollment>(`/api/student/enrollments/${courseId}`, undefined, "Your enrollment couldn't be loaded.");
}

export async function getMyPayments(): Promise<Payment[]> {
  return (await request<Payment[]>("/api/student/payments", undefined, "Payments couldn't be loaded.")) ?? [];
}

// ---------------------------------------------------------------- Learning

export function markLessonComplete(courseId: string, lessonId: string): Promise<Enrollment> {
  return request<Enrollment>(
    `/api/student/enrollments/${courseId}/lessons/${lessonId}/complete`,
    { method: "POST" },
    "Your progress wasn't saved."
  );
}

export async function getStudentCourseSections(courseId: string): Promise<any[]> {
  return (await request<any[]>(`/api/student/courses/${courseId}/sections`, undefined, "Sections couldn't be loaded.")) ?? [];
}

export async function getStudentSectionLessons(sectionId: string): Promise<any[]> {
  return (await request<any[]>(`/api/student/sections/${sectionId}/lessons`, undefined, "Lessons couldn't be loaded.")) ?? [];
}

export function getStudentLesson(lessonId: string): Promise<any> {
  return request<any>(`/api/student/lessons/${lessonId}`, undefined, "This lesson couldn't be loaded.");
}
'@

Write-ProjectFile "app/admin/payments/page.tsx" @'
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Badge,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Input,
  PageHeader,
  PageLoader,
  Stat,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  type BadgeTone,
} from "@/components/ui";
import { CheckCircle, Clock, CreditCard, Search, Wallet } from "@/components/ui/icons";
import { getAllPayments, type AdminPayment } from "@/lib/api/payments";
import { formatDate, formatMoney, refField } from "@/lib/utils";

type StatusFilter = "all" | "success" | "pending" | "failed";

const filters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "success", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

const statusDisplay: Record<string, { label: string; tone: BadgeTone }> = {
  success: { label: "Paid", tone: "success" },
  pending: { label: "Pending", tone: "neutral" },
  failed: { label: "Failed", tone: "danger" },
};

function learnerName(payment: AdminPayment): string {
  const name = [refField(payment.userId, "firstName"), refField(payment.userId, "lastName")].filter(Boolean).join(" ");
  return name || "No name";
}

function learnerEmail(payment: AdminPayment): string {
  return refField(payment.userId, "email") ?? (typeof payment.userId === "string" ? payment.userId : "Unknown learner");
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const load = useCallback(async () => {
    try {
      const data = await getAllPayments();
      setPayments([...data].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (payments ?? []).filter((payment) => {
      if (status !== "all" && payment.status !== status) return false;
      if (!term) return true;
      return [learnerName(payment), learnerEmail(payment), refField(payment.courseId, "title") ?? "", payment.reference].some((value) =>
        value.toLowerCase().includes(term)
      );
    });
  }, [payments, query, status]);

  const header = <PageHeader title="Payments" description="Every course purchase on the platform, including checkouts that weren't finished." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Payments didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      </>
    );
  }

  if (!payments) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  const paid = payments.filter((payment) => payment.status === "success");
  const counts: Record<StatusFilter, number> = {
    all: payments.length,
    success: paid.length,
    pending: payments.filter((payment) => payment.status === "pending").length,
    failed: payments.filter((payment) => payment.status === "failed").length,
  };
  const revenue = paid.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <>
      {header}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Revenue" value={formatMoney(revenue)} icon={<Wallet />} />
        <Stat label="Paid" value={counts.success} icon={<CheckCircle />} tone="success" />
        <Stat label="Unfinished checkouts" value={counts.pending} icon={<Clock />} hint={`${counts.failed} failed`} />
      </div>

      {payments.length === 0 ? (
        <Card className="mt-6">
          <EmptyState icon={<CreditCard className="size-5" />} title="No payments yet" description="Payments appear here when learners buy a paid course." />
        </Card>
      ) : (
        <>
          <div className="mb-4 mt-8 flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex-1">
              <Input
                type="search"
                aria-label="Search payments"
                placeholder="Search by name, email, course or reference"
                icon={<Search />}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {filters.map((option) => (
                <Chip key={option.value} selected={status === option.value} count={counts[option.value]} onClick={() => setStatus(option.value)}>
                  {option.label}
                </Chip>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <Card>
              <EmptyState title="No payments match" description="Try a different search or status." />
            </Card>
          ) : (
            <Table>
              <THead>
                <tr>
                  <TH>Date</TH>
                  <TH>Learner</TH>
                  <TH>Course</TH>
                  <TH>Reference</TH>
                  <TH align="right">Amount</TH>
                  <TH>Status</TH>
                </tr>
              </THead>
              <TBody>
                {visible.map((payment) => {
                  const display = statusDisplay[payment.status] ?? { label: payment.status, tone: "neutral" as BadgeTone };
                  return (
                    <TR key={payment._id}>
                      <TD label="Date">
                        <span className="whitespace-nowrap text-muted-foreground">{formatDate(payment.paidAt ?? payment.createdAt)}</span>
                      </TD>
                      <TD label="Learner">
                        <span className="block text-foreground">{learnerName(payment)}</span>
                        <span className="block break-all text-xs text-muted-foreground">{learnerEmail(payment)}</span>
                      </TD>
                      <TD label="Course">
                        <span className="text-foreground">{refField(payment.courseId, "title") ?? "Course"}</span>
                      </TD>
                      <TD label="Reference">
                        <span className="break-all font-mono text-xs text-muted-foreground">{payment.reference}</span>
                      </TD>
                      <TD label="Amount" align="right">
                        <span className="font-semibold tabular-nums text-foreground">{formatMoney(payment.amount)}</span>
                      </TD>
                      <TD label="Status">
                        <Badge tone={display.tone} dot>
                          {display.label}
                        </Badge>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </>
      )}
    </>
  );
}
'@

Write-ProjectFile "app/admin/page.tsx" @'
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge, ButtonLink, Card, CardHeader, ErrorState, PageHeader, PageLoader, Stat } from "@/components/ui";
import { BarChart, BookOpen, ChevronRight, Plus, Target, Wallet } from "@/components/ui/icons";
import { getCourses, type Course } from "@/lib/api/courses";
import { getLevels, type LearnerLevel } from "@/lib/api/learner-levels";
import { getAllPayments, type AdminPayment } from "@/lib/api/payments";
import { getSkills, type Skill } from "@/lib/api/skills";
import { formatDate, formatMoney, plural, refField } from "@/lib/utils";

interface OverviewData {
  courses: Course[];
  skills: Skill[];
  levels: LearnerLevel[];
  payments: AdminPayment[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const [courses, skills, levels, payments] = await Promise.all([
        getCourses(),
        getSkills(),
        getLevels(),
        getAllPayments().catch(() => [] as AdminPayment[]),
      ]);
      setData({ courses, skills, levels, payments });
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function retry() {
    setFailed(false);
    setData(null);
    load();
  }

  if (failed) return <ErrorState title="The overview didn't load" onRetry={retry} />;
  if (!data) return <PageLoader />;

  const published = data.courses.filter((course) => course.isPublished).length;
  const drafts = data.courses.filter((course) => !course.isPublished);
  const activeLevels = data.levels.filter((level) => level.isActive).length;
  const successful = data.payments.filter((payment) => payment.status === "success");
  const revenue = successful.reduce((sum, payment) => sum + payment.amount, 0);
  const recentPayments = [...data.payments]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <>
      <PageHeader
        title="Overview"
        description="Your catalog and revenue at a glance."
        actions={
          <ButtonLink href="/admin/courses?new=1" icon={<Plus />}>
            New course
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Published courses" value={published} hint={`${data.courses.length} in total`} icon={<BookOpen />} />
        <Stat label="Skills" value={data.skills.length} icon={<Target />} />
        <Stat label="Active levels" value={activeLevels} hint={`${data.levels.length} in total`} icon={<BarChart />} />
        <Stat label="Revenue" value={formatMoney(revenue)} hint={plural(successful.length, "successful payment")} icon={<Wallet />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Drafts"
            description="Courses learners can't see yet."
            action={
              <ButtonLink href="/admin/courses" variant="ghost" size="sm">
                All courses
              </ButtonLink>
            }
          />
          {drafts.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Every course is published.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {drafts.slice(0, 5).map((course) => (
                <li key={course._id}>
                  <Link href={`/admin/courses/${course._id}`} className="group flex items-center justify-between gap-3 rounded-md py-3 text-sm">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-foreground group-hover:text-primary">{course.title}</span>
                      <span className="block truncate text-muted-foreground">{refField(course.levelId, "name") ?? "No level"}</span>
                    </span>
                    <ChevronRight className="text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Recent payments"
            action={
              <ButtonLink href="/admin/payments" variant="ghost" size="sm">
                All payments
              </ButtonLink>
            }
          />
          {recentPayments.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No payments yet. They appear here when learners buy a course.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {recentPayments.map((payment) => (
                <li key={payment._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-foreground">{refField(payment.courseId, "title") ?? "Course"}</span>
                    <span className="block truncate text-muted-foreground">{refField(payment.userId, "email") ?? "Unknown learner"}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-semibold tabular-nums text-foreground">{formatMoney(payment.amount)}</span>
                    {payment.status === "success" ? (
                      <span className="text-xs text-muted-foreground">{formatDate(payment.paidAt ?? payment.createdAt)}</span>
                    ) : payment.status === "pending" ? (
                      <Badge dot>Pending</Badge>
                    ) : (
                      <Badge tone="danger" dot>
                        Failed
                      </Badge>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
'@

Write-Host ""
Write-Host "Phase 0 frontend done. Restart: npm run dev"