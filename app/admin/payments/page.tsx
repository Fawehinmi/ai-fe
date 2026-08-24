"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

interface Payment {
  _id: string;
  userId: { _id: string; name?: string; email?: string } | string;
  courseId: { _id: string; title?: string } | string;
  type: string;
  reference: string;
  amount: number;
  status: string;
  createdAt: string;
}

async function getAllPayments(): Promise<Payment[]> {
  const res = await fetch("/api/admin/payments");
  if (!res.ok) throw new Error("Failed to fetch payments");
  return res.json();
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getAllPayments()
      .then(setPayments)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = payments.filter((p) => {
    const s = search.toLowerCase();
    const email = typeof p.userId === "object" ? p.userId?.email ?? "" : "";
    const course = typeof p.courseId === "object" ? p.courseId?.title ?? "" : "";
    return (
      email.toLowerCase().includes(s) ||
      course.toLowerCase().includes(s) ||
      p.reference.toLowerCase().includes(s)
    );
  });

  const totalRevenue = payments
    .filter((p) => p.status === "success")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold font-satoshi text-white tracking-tight">Payments</h1>
          <p className="text-sm text-[#a1a1aa] mt-1 font-inter">All transactions across the platform</p>
        </div>
        <div className="bg-[#101828] border border-white/10 rounded-2xl px-5 py-3 text-right">
          <p className="text-[11px] text-[#a1a1aa] uppercase tracking-wider mb-0.5">Total Revenue</p>
          <p className="text-xl font-black text-white">₦{totalRevenue.toLocaleString()}</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Transactions", value: payments.length, color: "text-white" },
          { label: "Successful", value: payments.filter(p => p.status === "success").length, color: "text-emerald-400" },
          { label: "Failed", value: payments.filter(p => p.status === "failed").length, color: "text-red-400" },
        ].map((s) => (
          <div key={s.label} className="bg-[#101828] border border-white/10 rounded-2xl px-5 py-4">
            <p className="text-[11px] text-[#a1a1aa] uppercase tracking-wider mb-1">{s.label}</p>
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a1a1aa]">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
        </span>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by email, course or reference…"
          className="admin-input pl-9 w-full"
        />
      </div>

      {/* Table */}
      <div className="adm-card">
        <div className="overflow-x-auto">
          <table className="adm-table">
            <thead>
              <tr>
                {["Date", "Student", "Course", "Reference", "Amount", "Status"].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <div className="w-6 h-6 rounded-full border-2 border-white/20 border-t-[#155EEF] animate-spin mx-auto" />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-[#a1a1aa] text-sm">
                    No payments found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const email = typeof p.userId === "object" ? p.userId?.email ?? "—" : p.userId;
                  const course = typeof p.courseId === "object" ? p.courseId?.title ?? "—" : p.courseId;
                  return (
                    <tr key={p._id}>
                      <td className="whitespace-nowrap">
                        {new Date(p.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                      </td>
                      <td className="max-w-[160px] truncate">{email}</td>
                      <td className="max-w-[160px] truncate">{course}</td>
                      <td>
                        <code className="text-[11px] text-[#a1a1aa] bg-white/5 border border-white/10 px-2 py-0.5 rounded font-mono">{p.reference}</code>
                      </td>
                      <td className="font-semibold text-white whitespace-nowrap">
                        ₦{p.amount.toLocaleString()}
                      </td>
                      <td>
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${p.status === "success"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-red-500/10 text-red-400 border border-red-500/20"
                          }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${p.status === "success" ? "bg-emerald-400" : "bg-red-400"}`} />
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
