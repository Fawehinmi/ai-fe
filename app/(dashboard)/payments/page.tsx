"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

interface Payment {
  _id: string;
  courseId: { _id: string; title?: string; thumbnail?: string } | string;
  type: string;
  reference: string;
  amount: number;
  status: string;
  createdAt: string;
}

async function fetchMyPayments(): Promise<Payment[]> {
  const res = await fetch("/api/student/payments");
  if (!res.ok) throw new Error("Failed to fetch payments");
  return res.json();
}

export default function StudentPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyPayments()
      .then(setPayments)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  const totalSpent = payments
    .filter((p) => p.status === "success")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">My Payments</h1>
          <p className="text-sm text-slate-500 mt-1">Your complete transaction history</p>
        </div>
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl px-5 py-3 text-right">
          <p className="text-[11px] text-slate-500 uppercase tracking-wider mb-0.5">Total Spent</p>
          <p className="text-xl font-black text-white">₦{totalSpent.toLocaleString()}</p>
        </div>
      </div>

      {/* Payments list */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 rounded-full border-2 border-slate-700 border-t-brand-500 animate-spin" />
        </div>
      ) : payments.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <svg className="w-12 h-12 mx-auto mb-4 text-slate-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <path d="M2 10h20" />
          </svg>
          <p className="text-sm font-medium">No payments yet</p>
          <p className="text-xs text-slate-600 mt-1">Enroll in a paid course to see your transactions here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {payments.map((p) => {
            const course = typeof p.courseId === "object" ? p.courseId : null;
            const title = course?.title ?? "Unknown Course";
            const thumb = course?.thumbnail ?? null;
            return (
              <div key={p._id} className="flex items-center gap-4 bg-slate-900/60 border border-slate-800/60 rounded-2xl px-5 py-4 hover:border-slate-700/60 transition-colors">
                {/* Thumbnail */}
                <div className="w-12 h-12 rounded-xl bg-slate-800 overflow-hidden shrink-0">
                  {thumb ? (
                    <img src={thumb} alt={title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-600">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                        <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{title}</p>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono">{p.reference}</p>
                </div>

                {/* Amount + Status */}
                <div className="text-right shrink-0 space-y-1">
                  <p className="text-sm font-bold text-white">₦{p.amount.toLocaleString()}</p>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    p.status === "success"
                      ? "bg-green-500/10 text-green-400 border border-green-500/20"
                      : "bg-red-500/10 text-red-400 border border-red-500/20"
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${p.status === "success" ? "bg-green-400" : "bg-red-400"}`} />
                    {p.status}
                  </span>
                </div>

                {/* Date */}
                <div className="text-right shrink-0 text-xs text-slate-500 w-20">
                  {new Date(p.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
