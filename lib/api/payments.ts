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
