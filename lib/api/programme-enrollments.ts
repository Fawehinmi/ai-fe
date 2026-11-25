import { jsonBody, request } from "./http";
import type { ProgrammeLevel } from "./programmes";

export type ProgrammeTrack = "self_paced" | "cohort";

export type ProgrammeEnrollmentStatus =
  | "awaiting_payment"
  | "active"
  | "payment_overdue"
  | "expired"
  | "completed"
  | "withdrawn"
  | "upgraded";

export const ENROLLMENT_STATUS_LABELS: Record<ProgrammeEnrollmentStatus, string> = {
  awaiting_payment: "Awaiting payment",
  active: "Active",
  payment_overdue: "Payment overdue",
  expired: "Access ended",
  completed: "Completed",
  withdrawn: "Withdrawn",
  upgraded: "Moved to a cohort",
};

export interface Instalment {
  number: number;
  amount: number;
  dueDate: string;
  paidAt?: string | null;
}

export interface EnrolledProgrammeRef {
  _id: string;
  title: string;
  slug: string;
  levels?: ProgrammeLevel[];
  coverImage?: string;
  renewalPrice?: number;
  accessMonths?: number;
}

export interface EnrolledCohortRef {
  _id: string;
  name: string;
  startDate: string;
  endDate?: string | null;
  mode: string;
  venue?: string;
  meetingInfo?: string;
}

export interface MyProgrammeEnrollment {
  _id: string;
  programmeId: EnrolledProgrammeRef | string;
  track: ProgrammeTrack;
  cohortId?: EnrolledCohortRef | string | null;
  status: ProgrammeEnrollmentStatus;
  totalPrice: number;
  amountPaid: number;
  instalments: Instalment[];
  accessExpiresAt?: string | null;
  activatedAt?: string | null;
  currentLevelId?: string | null;
}

export type CheckoutResult =
  | { enrolled: true; enrollmentId: string }
  | { enrolled: false; enrollmentId: string; authorizationUrl: string; reference: string };

export interface ProgrammePaymentSummary {
  enrollmentId: string;
  status: ProgrammeEnrollmentStatus;
  track: ProgrammeTrack;
  programme: { _id: string; title: string; slug: string } | null;
  totalPrice: number;
  amountPaid: number;
  accessExpiresAt: string | null;
  nextInstalment: Instalment | null;
}

export function enrolledProgramme(enrollment: MyProgrammeEnrollment): EnrolledProgrammeRef | null {
  return typeof enrollment.programmeId === "object" && enrollment.programmeId ? enrollment.programmeId : null;
}

export function enrolledCohort(enrollment: MyProgrammeEnrollment): EnrolledCohortRef | null {
  return typeof enrollment.cohortId === "object" && enrollment.cohortId ? enrollment.cohortId : null;
}

export function nextUnpaid(instalments: Instalment[]): Instalment | null {
  return [...instalments].sort((a, b) => a.number - b.number).find((instalment) => !instalment.paidAt) ?? null;
}

/** Sends the browser to Paystack when payment is needed. Returns true if it did. */
export function goToCheckout(result: CheckoutResult): boolean {
  if (!result.enrolled) {
    window.location.href = result.authorizationUrl;
    return true;
  }
  return false;
}

export function getMyProgrammes(): Promise<MyProgrammeEnrollment[]> {
  return request<MyProgrammeEnrollment[]>("/api/programme-enrollments/mine", undefined, "Your programmes couldn't be loaded.");
}

export function startSelfPaced(programmeId: string): Promise<CheckoutResult> {
  return request<CheckoutResult>(`/api/programme-enrollments/self-paced/${programmeId}`, { method: "POST" }, "The payment page didn't open.");
}

export function payNextInstalment(enrollmentId: string): Promise<CheckoutResult> {
  return request<CheckoutResult>(`/api/programme-enrollments/${enrollmentId}/pay`, { method: "POST" }, "The payment page didn't open.");
}

export function renewAccess(enrollmentId: string): Promise<CheckoutResult> {
  return request<CheckoutResult>(`/api/programme-enrollments/${enrollmentId}/renew`, { method: "POST" }, "The payment page didn't open.");
}

export function verifyProgrammePayment(reference: string): Promise<ProgrammePaymentSummary> {
  return request<ProgrammePaymentSummary>("/api/programme-enrollments/verify", jsonBody({ reference }), "Your payment couldn't be confirmed.");
}
