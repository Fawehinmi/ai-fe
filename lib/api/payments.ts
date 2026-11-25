import { request } from "./http";

export type PaymentStatus = "pending" | "success" | "failed";

export interface AdminPayment {
  _id: string;
  userId: { _id: string; email?: string; firstName?: string; lastName?: string } | string;
  courseId: { _id: string; title?: string; thumbnail?: string } | string | null;
  programmeId?: { _id: string; title?: string } | string | null;
  cohortId?: { _id: string; name?: string } | string | null;
  type: string;
  purpose?: string | null;
  description?: string;
  reference: string;
  amount: number;
  status: PaymentStatus | string;
  createdAt: string;
  paidAt?: string;
}

/** What a payment was for, e.g. "Python for AI" or "Applied AI Diploma, January 2027 cohort, part 1 of 3" */
export function paymentLabel(payment: Pick<AdminPayment, "description" | "programmeId" | "courseId">): string {
  if (payment.description) return payment.description;
  if (payment.programmeId && typeof payment.programmeId === "object" && payment.programmeId.title) return payment.programmeId.title;
  if (payment.courseId && typeof payment.courseId === "object" && payment.courseId.title) return payment.courseId.title;
  return "Payment";
}

export function getAllPayments(): Promise<AdminPayment[]> {
  return request<AdminPayment[]>("/api/admin/payments", undefined, "Payments couldn't be loaded.");
}
