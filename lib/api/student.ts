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
