"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getMyEnrollments, getMyPayments, type Enrollment, type Payment } from "@/lib/api/student";
import StreakCard from "@/components/StreakCard";

export default function DashboardPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      const [enrollData, payData] = await Promise.all([
        getMyEnrollments(),
        getMyPayments().catch(() => []),
      ]);
      setEnrollments(enrollData);
      setPayments(payData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
      </div>
    );
  }

  const activeEnrollments = enrollments.filter(e => e.status === 'ACTIVE');
  const completedEnrollments = enrollments.filter(e => e.status === 'COMPLETED');

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-16">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Welcome back!</h1>
        <p className="text-slate-400 mt-1">Ready to continue your learning journey?</p>
      </div>

      {/* Daily Login Streak Card */}
      <StreakCard />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Continue Learning</h2>
          {activeEnrollments.length > 0 && (
            <Link href="/courses" className="text-sm font-semibold text-brand-400 hover:text-brand-300">
              Browse more courses &rarr;
            </Link>
          )}
        </div>

        {activeEnrollments.length === 0 ? (
          <div className="p-8 border border-slate-800/60 bg-slate-900/60 rounded-2xl flex flex-col items-center justify-center text-center">
            <svg className="w-12 h-12 text-slate-700 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            <h3 className="text-slate-300 font-bold mb-2">No active courses</h3>
            <p className="text-sm text-slate-500 mb-4 max-w-sm">You haven't enrolled in any courses yet. Explore our catalog to get started!</p>
            <Link href="/courses" className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-colors">
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeEnrollments.map((enr) => {
              const course = enr.courseId as any;
              return (
                <div key={enr._id} className="p-5 border border-slate-800/60 bg-slate-900/60 rounded-2xl flex flex-col hover:border-slate-700 transition-colors">
                  <div className="flex items-start gap-4 mb-4">
                    {course.thumbnail ? (
                      <img src={course.thumbnail} alt={course.title} className="w-20 h-16 object-cover rounded-lg border border-slate-700/50" />
                    ) : (
                      <div className="w-20 h-16 rounded-lg bg-slate-800/80 flex items-center justify-center text-slate-600">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                          <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-bold text-white truncate">{course.title}</h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{course.description || "No description provided."}</p>
                    </div>
                  </div>
                  
                  <div className="mt-auto space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-400">Progress</span>
                      <span className="text-brand-400">{enr.progressPercentage}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-500 rounded-full transition-all duration-500" style={{ width: `${enr.progressPercentage}%` }} />
                    </div>
                    <Link href={`/learn/${course._id}`} className="block mt-4 text-center w-full py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold rounded-xl transition-colors">
                      Resume Learning
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {completedEnrollments.length > 0 && (
        <div className="space-y-4 pt-8">
          <h2 className="text-lg font-bold text-white">Completed Courses</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {completedEnrollments.map((enr) => {
              const course = enr.courseId as any;
              return (
                <div key={enr._id} className="p-4 border border-slate-800/60 bg-slate-900/60 rounded-2xl flex flex-col opacity-80 hover:opacity-100 transition-opacity">
                  <h3 className="text-sm font-bold text-white truncate mb-2">{course.title}</h3>
                  <div className="flex items-center gap-2 mt-auto">
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">100% Completed</span>
                    <Link href={`/courses/${course._id}`} className="text-xs text-slate-400 hover:text-white underline ml-auto">
                      View Course
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Payment History */}
      <div className="space-y-4 pt-8 border-t border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center">
            <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
              <line x1="1" y1="10" x2="23" y2="10" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-white">Payment History</h2>
        </div>

        {payments.length === 0 ? (
          <div className="p-6 border border-slate-800/60 bg-slate-900/40 rounded-2xl text-center">
            <p className="text-sm text-slate-500">No payments yet. Paid course purchases will appear here.</p>
          </div>
        ) : (
          <div className="border border-slate-800/60 bg-slate-900/40 rounded-2xl overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-slate-800/60 bg-slate-900/60">
              <span className="col-span-5 text-[10px] font-bold uppercase tracking-widest text-slate-500">Course</span>
              <span className="col-span-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Reference</span>
              <span className="col-span-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 text-right">Amount</span>
              <span className="col-span-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 text-right">Date</span>
            </div>

            {/* Table rows */}
            <div className="divide-y divide-slate-800/60">
              {payments.map((payment) => {
                const course = typeof payment.courseId === 'object' ? payment.courseId : null;
                const date = new Date(payment.createdAt).toLocaleDateString('en-GB', {
                  day: '2-digit', month: 'short', year: 'numeric',
                });

                return (
                  <div key={payment._id} className="grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-slate-800/20 transition-colors">
                    <div className="col-span-5 flex items-center gap-3 min-w-0">
                      {course?.thumbnail ? (
                        <img src={course.thumbnail} alt={course.title} className="w-8 h-8 rounded-md object-cover shrink-0 border border-slate-700/50" />
                      ) : (
                        <div className="w-8 h-8 rounded-md bg-slate-800 shrink-0 flex items-center justify-center text-slate-600">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                            <path d="M12 2L2 7l10 5 10-5-10-5z" />
                          </svg>
                        </div>
                      )}
                      <span className="text-sm font-semibold text-white truncate">
                        {course?.title ?? 'Course'}
                      </span>
                    </div>

                    <div className="col-span-3 min-w-0">
                      <span className="text-xs font-mono text-slate-400 truncate block" title={payment.reference}>
                        {payment.reference.length > 16 ? `${payment.reference.slice(0, 16)}…` : payment.reference}
                      </span>
                    </div>

                    <div className="col-span-2 text-right">
                      <span className="text-sm font-bold text-emerald-400">
                        ₦{payment.amount.toLocaleString()}
                      </span>
                    </div>

                    <div className="col-span-2 text-right">
                      <span className="text-xs text-slate-500">{date}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
