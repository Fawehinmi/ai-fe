"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getCoursePrerequisites, type PrerequisiteChainResult, type RecommendedCourse } from "@/lib/api/student";

interface Props {
  courseId: string;
  courseTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function PrerequisiteChainModal({
  courseId,
  courseTitle,
  isOpen,
  onClose,
}: Props) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PrerequisiteChainResult | null>(null);

  useEffect(() => {
    if (isOpen && courseId) {
      loadPrerequisites();
    }
  }, [isOpen, courseId]);

  async function loadPrerequisites() {
    setLoading(true);
    try {
      const res = await getCoursePrerequisites(courseId);
      setData(res);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20 mb-2">
              <span>🔒</span> Prerequisite Pathway
            </div>
            <h2 className="text-xl font-bold text-white leading-snug">
              How to Unlock: <span className="text-brand-400">{courseTitle}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Our graph recommendation engine mapped out the shortest learning path to unlock this course.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-slate-700 border-t-brand-500 animate-spin" />
              <p className="text-xs text-slate-400">Traversing skill graph...</p>
            </div>
          ) : !data || data.chain.length === 0 ? (
            <div className="p-8 text-center bg-slate-800/30 border border-slate-800 rounded-2xl">
              <p className="text-sm font-semibold text-slate-300 mb-1">
                {data?.alreadyEligible ? "You are already eligible!" : "No prerequisites found"}
              </p>
              <p className="text-xs text-slate-500">
                {data?.alreadyEligible
                  ? "You have already mastered all required skills for this course. You can enroll right away!"
                  : "We couldn't find published courses granting the remaining skills at this moment."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Recommended Learning Sequence ({data.chain.length} course{data.chain.length > 1 ? "s" : ""})
              </p>

              {data.chain.map((step, idx) => (
                <div key={step.course._id} className="relative group">
                  {/* Step Card */}
                  <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 hover:border-brand-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-sm group-hover:text-brand-300 transition-colors">
                          {step.course.title}
                        </h4>
                        {step.course.description && (
                          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                            {step.course.description}
                          </p>
                        )}
                        {/* Skills Unlocked */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          <span className="text-[10px] text-slate-400 font-medium">Unlocks:</span>
                          {step.unlocksSkills.map((s) => (
                            <span
                              key={s._id}
                              className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            >
                              ✓ {s.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <Link
                      href={`/courses/${step.course._id}`}
                      onClick={onClose}
                      className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs transition-colors shrink-0 text-center shadow-md shadow-brand-500/20"
                    >
                      View Course &rarr;
                    </Link>
                  </div>

                  {/* Connector Arrow */}
                  {idx < data.chain.length - 1 && (
                    <div className="flex justify-center py-1">
                      <svg className="w-4 h-4 text-slate-600 animate-bounce" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                      </svg>
                    </div>
                  )}
                </div>
              ))}

              {/* Target Course Destination */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-brand-900/30 to-indigo-900/30 border border-brand-500/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🎯</span>
                  <div>
                    <p className="text-xs text-brand-300 font-bold uppercase tracking-wider">Destination</p>
                    <p className="text-sm font-bold text-white">{courseTitle}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  Ready to enroll!
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
