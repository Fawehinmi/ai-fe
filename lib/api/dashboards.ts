import type { Announcement } from "./announcements";
import type { MyAttendance, ScheduleItem } from "./class-sessions";
import { request } from "./http";

export interface LearnerHome {
  firstName: string;
  continueLearning: { courseId: string; title: string; progress: number; nextLesson: { _id: string; title: string } | null }[];
  dueSoon: { id: string; source: string; title: string; kind: string; courseId: string; courseTitle: string; dueAt: string }[];
  recentGrades: { activityId: string; title: string; courseTitle: string; percent: number; passed: boolean; at: string }[];
  upcomingClasses: ScheduleItem[];
  attendance: MyAttendance[];
  announcements: Announcement[];
  programmes: { _id: string; title: string; slug: string; track: string; cohortName: string | null; status: string; nextPayment: { amount: number; dueDate: string; number: number; of: number } | null; accessExpiresAt: string | null }[];
  certificates: { title: string; type: string; code: string; number: string; issuedAt: string }[];
  counts: { courses: number; completed: number; certificates: number };
}

export interface TeachingDashboard {
  marking: { waiting: number; oldestHours: number | null; averageTurnaroundHours: number | null };
  discussions: { unanswered: number; openReports: number };
  classes: { _id: string; title: string; startsAt: string; endsAt: string; cohortName: string; attendanceTaken: boolean; started: boolean }[];
  courses: { _id: string; title: string; isPublished: boolean; learners: number; averageProgress: number; averageGrade: number | null; atRisk: number }[];
  atRisk: { userId: string; name: string; studentId: string | null; courses: string[]; reasons: string[] }[];
  hardestQuestions: { activityId: string; activityTitle: string; question: string; correctRate: number; answers: number }[];
}

export interface Overview {
  revenue: { thisMonth: number; lastMonth: number; thisYear: number; paymentsThisMonth: number; months: { month: string; course: number; programme: number }[] };
  owed: { outstanding: number; overdue: number; overdueLearners: number };
  learners: { total: number; newThisMonth: number; activeLast30Days: number; cohortPlaces: number; selfPacedPlaces: number };
  admissions: { awaitingDecision: number; offered: number; enrolled: number; waitlisted: number; rejected: number; expired: number; total: number };
  renewals: { endingWithin30Days: number; paidLast30Days: number; paidAmountLast30Days: number };
  certificates: { total: number; thisMonth: number };
  attention: { newEnquiries: number; markingBacklog: number; openReports: number };
  cohorts: { _id: string; name: string; programme: string; status: string; startDate: string; capacity: number | null; places: number; expected: number; collected: number; attendance: number | null }[];
}

export const getLearnerHome = () => request<LearnerHome>("/api/dashboard/learner", undefined, "Your home page couldn't be loaded.");
export const getTeaching = () => request<TeachingDashboard>("/api/admin/dashboard/teaching", undefined, "The teaching dashboard couldn't be loaded.");
export const getOverview = () => request<Overview>("/api/admin/dashboard/overview", undefined, "The dashboard couldn't be loaded.");
export const getPaymentsReport = (from: string, to: string) =>
  request<{ paidAt: string; reference: string; name: string; email: string; studentId: string; type: string; purpose: string; description: string; amount: number }[]>(
    `/api/admin/dashboard/reports/payments?from=${from}&to=${to}`,
    undefined,
    "The payments report couldn't be loaded."
  );

export const naira = (amount: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
export const whenShort = (iso: string) => new Intl.DateTimeFormat("en-NG", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(iso));
export const dateShort = (iso: string) => new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
