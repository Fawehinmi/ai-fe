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
  status: 'ACTIVE' | 'COMPLETED';
  enrolledAt: string;
  progressPercentage: number;
}

export interface Payment {
  _id: string;
  userId: string;
  courseId: { _id: string; title: string; thumbnail?: string } | string;
  type: 'course';
  reference: string;
  amount: number;
  status: 'success' | 'failed';
  createdAt: string;
}

export async function getStudentSkills(): Promise<Skill[]> {
  const res = await fetch("/api/student/skills");
  if (!res.ok) throw new Error("Failed to fetch skills");
  return res.json();
}

export async function getStudentCourses(levelId?: string): Promise<Course[]> {
  const url = levelId ? `/api/student/courses?levelId=${levelId}` : `/api/student/courses`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch courses");
  const data = await res.json();
  // Handle both raw course arrays and lock-status arrays
  if (Array.isArray(data) && data.length > 0 && 'course' in data[0]) {
    return data.map((item: CourseWithLockStatus) => item.course);
  }
  return data;
}

export async function getStudentCoursesWithLockStatus(): Promise<CourseWithLockStatus[]> {
  const res = await fetch("/api/student/courses");
  if (!res.ok) throw new Error("Failed to fetch courses with lock status");
  const data = await res.json();
  if (Array.isArray(data) && data.length > 0 && 'course' in data[0]) {
    return data;
  }
  // If backend returned simple courses array, wrap them
  return data.map((course: Course) => ({
    course,
    locked: false,
    missingSkills: [],
  }));
}

export async function getStudentCourse(courseId: string): Promise<Course> {
  const res = await fetch(`/api/student/courses/${courseId}`);
  if (!res.ok) throw new Error("Failed to fetch course");
  return res.json();
}

export async function getCoursePrerequisites(courseId: string): Promise<PrerequisiteChainResult> {
  const res = await fetch(`/api/student/courses/${courseId}/prerequisites`);
  if (!res.ok) throw new Error("Failed to fetch prerequisite recommendations");
  return res.json();
}

export async function getCourseEligibility(courseId: string): Promise<EnrollmentEligibility> {
  const res = await fetch(`/api/student/courses/${courseId}/eligibility`);
  if (!res.ok) throw new Error("Failed to check course eligibility");
  return res.json();
}

export async function getSkillPlacementQuiz(skillIds: string[]): Promise<SkillPlacementSet[]> {
  const res = await fetch(`/api/onboarding/test/skills?skillIds=${skillIds.join(",")}`);
  if (!res.ok) throw new Error("Failed to fetch skill placement questions");
  return res.json();
}

export async function submitSkillPlacement(payload: {
  results: { skillId: string; answers: { questionId: string; answer: string }[] }[];
}): Promise<SkillPlacementResult> {
  const res = await fetch("/api/onboarding/test/skills/evaluate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to evaluate skill test");
  }
  return res.json();
}

export async function enrollInCourse(courseId: string): Promise<Enrollment> {
  const res = await fetch(`/api/student/enrollments/${courseId}`, {
    method: "POST",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? err?.error ?? "Failed to enroll in course");
  }
  return res.json();
}

export async function initializePayment(courseId: string, callbackUrl: string): Promise<{ authorization_url: string; reference: string }> {
  const res = await fetch(`/api/student/enrollments/${courseId}/initialize`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callbackUrl }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error ?? "Failed to initialize payment");
  }
  return res.json();
}

export async function verifyEnrollment(courseId: string, reference: string): Promise<Enrollment> {
  const res = await fetch(`/api/student/enrollments/${courseId}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reference }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? err?.error ?? "Payment verification failed");
  }
  return res.json();
}

export async function getMyEnrollments(): Promise<Enrollment[]> {
  const res = await fetch(`/api/student/enrollments`);
  if (!res.ok) throw new Error("Failed to fetch enrollments");
  return res.json();
}

export async function getMyEnrollment(courseId: string): Promise<Enrollment | null> {
  const res = await fetch(`/api/student/enrollments/${courseId}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch enrollment");
  return res.json();
}

export async function getStudentLevels(): Promise<any[]> {
  const res = await fetch("/api/student/levels");
  if (!res.ok) throw new Error("Failed to fetch levels");
  return res.json();
}

export async function markLessonComplete(courseId: string, lessonId: string): Promise<Enrollment> {
  const res = await fetch(`/api/student/enrollments/${courseId}/lessons/${lessonId}/complete`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to mark lesson complete");
  return res.json();
}

export async function getStudentCourseSections(courseId: string): Promise<any[]> {
  const res = await fetch(`/api/student/courses/${courseId}/sections`);
  if (!res.ok) throw new Error("Failed to fetch sections");
  return res.json();
}

export async function getStudentSectionLessons(sectionId: string): Promise<any[]> {
  const res = await fetch(`/api/student/sections/${sectionId}/lessons`);
  if (!res.ok) throw new Error("Failed to fetch lessons");
  return res.json();
}

export async function getStudentLesson(lessonId: string): Promise<any> {
  const res = await fetch(`/api/student/lessons/${lessonId}`);
  if (!res.ok) throw new Error("Failed to fetch lesson");
  return res.json();
}

export async function getMyPayments(): Promise<Payment[]> {
  const res = await fetch(`/api/student/payments`);
  if (!res.ok) throw new Error("Failed to fetch payments");
  return res.json();
}

