"use client";

import React from "react";
import Link from "next/link";
import { useStreak } from "./StreakContext";

export default function StreakCard() {
  const { streak, loading, setIsModalOpen } = useStreak();

  if (loading) {
    return (
      <div className="p-6 border border-slate-800/60 bg-slate-900/40 rounded-2xl animate-pulse flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-5 w-32 bg-slate-800 rounded" />
          <div className="h-4 w-48 bg-slate-800 rounded" />
        </div>
        <div className="h-10 w-24 bg-slate-800 rounded-xl" />
      </div>
    );
  }

  const streakCount = streak?.streakCount || 0;
  const longestStreak = streak?.longestStreak || 0;
  const streakHistory = streak?.streakHistory || [];

  // Generate last 7 days list for weekly tracker
  const today = new Date();
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().slice(0, 10);
    const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
    const isToday = i === 6;
    const isActive = streakHistory.includes(dateStr) || (isToday && streakCount > 0);
    return {
      dateStr,
      dayName,
      isToday,
      isActive,
    };
  });

  return (
    <div className="p-6 border border-amber-500/20 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-amber-950/20 rounded-3xl relative overflow-hidden shadow-[0_0_30px_rgba(245,158,11,0.08)]">
      {/* Subtle glowing flame orb background */}
      <div className="absolute -right-10 -bottom-10 w-52 h-52 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
        {/* Left: Streak Counter & Copy */}
        <div className="flex items-center gap-5">
          <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-orange-500/20 to-red-500/10 border border-amber-500/30 flex items-center justify-center shadow-lg shrink-0">
            <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]">
              🔥
            </span>
            <div className="absolute -bottom-2 px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] tracking-tight">
              {streakCount} {streakCount === 1 ? "DAY" : "DAYS"}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg font-bold text-white tracking-tight">Daily Login Streak</h2>
              {longestStreak > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Best: {longestStreak} {longestStreak === 1 ? "Day" : "Days"}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-md leading-relaxed">
              {streakCount > 0
                ? "You're on an active streak! Continue completing lessons every day to maintain your momentum."
                : "Log in every day to spark your learning streak and accelerate your AI mastery."}
            </p>
          </div>
        </div>

        {/* Right: 7-Day Visual Activity Circles */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {last7Days.map((day, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1.5">
              <span className={`text-[10px] font-bold ${day.isToday ? "text-amber-400 font-extrabold" : "text-slate-500"}`}>
                {day.isToday ? "Today" : day.dayName}
              </span>
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-xs font-bold transition-all duration-200 ${
                  day.isActive
                    ? "bg-gradient-to-tr from-amber-500 to-orange-500 text-slate-950 font-black shadow-[0_0_12px_rgba(245,158,11,0.35)]"
                    : day.isToday
                    ? "border-2 border-dashed border-amber-500/50 bg-amber-500/5 text-amber-400"
                    : "bg-slate-800/60 border border-slate-700/50 text-slate-500"
                }`}
                title={`${day.dayName} (${day.dateStr})`}
              >
                {day.isActive ? (
                  <span className="text-sm">🔥</span>
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                )}
              </div>
            </div>
          ))}

          {/* Details CTA */}
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="ml-2 hidden sm:flex px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold items-center justify-center transition-colors shrink-0"
            title="View streak details"
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
}
