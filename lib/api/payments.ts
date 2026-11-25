export interface AdminPayment {
  _id: string;
  userId: { _id: string; email?: string; firstName?: string; lastName?: string; name?: string } | string;
  courseId: { _id: string; title?: string; thumbnail?: string } | string;
  type: string;
  reference: string;
  amount: number;
  status: string;
  createdAt: string;
}

export async function getAllPayments(): Promise<AdminPayment[]> {
  const res = await fetch("/api/admin/payments");
  if (!res.ok) throw new Error("Payments couldn't be loaded. Check your connection and try again.");
  return res.json();
}
