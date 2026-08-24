"use client";

import React, { useState, useRef, useEffect } from "react";
import { useStreak } from "./StreakContext";

export default function StreakBadge() {
  const { streak, loading, setIsModalOpen } = useStreak();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setPopoverOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (loading) {
    return (
      <div className="h-8 w-16 bg-slate-800/50 animate-pulse rounded-full border border-slate-800" />
    );
  }

  const streakCount = streak?.streakCount || 0;
  const longestStreak = streak?.longestStreak || 0;
  const isActive = streakCount > 0;

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      {/* Top Bar Streak Button */}
      <button
        type="button"
        id="streak-topbar-button"
        onClick={() => setPopoverOpen((prev) => !prev)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer select-none ${
          isActive
            ? "bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-red-500/15 text-amber-300 border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.15)] hover:border-amber-400/50 hover:shadow-[0_0_20px_rgba(245,158,11,0.25)]"
            : "bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700"
        }`}
        title={`${streakCount} Day Streak`}
      >
        <span className={`inline-block text-sm transform transition-transform ${isActive ? "animate-bounce" : "grayscale opacity-60"}`}>
          🔥
        </span>
        <span className="font-extrabold tracking-tight">
          {streakCount} {streakCount === 1 ? "day" : "days"}
        </span>
      </button>

      {/* Interactive Dropdown / Popover */}
      {popoverOpen && (
        <div className="absolute right-0 mt-2 w-72 p-4 bg-slate-900/95 backdrop-blur-xl border border-slate-700/70 rounded-2xl shadow-2xl z-50 animate-scale-in text-left">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="text-xl">🔥</span>
              <div>
                <h4 className="text-sm font-bold text-white leading-tight">Daily Streak</h4>
                <p className="text-[11px] text-amber-400/90 font-medium">
                  {streakCount > 0 ? `${streakCount}-Day Active Streak` : "Start your streak today!"}
                </p>
              </div>
            </div>
            {longestStreak > 0 && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Best: {longestStreak}d
              </span>
            )}
          </div>

          <div className="py-3 text-xs text-slate-300 space-y-2">
            <p className="leading-relaxed">
              {streakCount > 0
                ? "You're doing great! Complete lessons and log in daily to keep your flame burning strong."
                : "Log in and complete courses daily to build your learning streak and earn achievements!"}
            </p>
          </div>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setPopoverOpen(false);
                setIsModalOpen(true);
              }}
              className="text-xs font-semibold text-brand-400 hover:text-brand-300 transition-colors"
            >
              View Streak Details &rarr;
            </button>
            <span className="text-[10px] text-slate-500">Updated today</span>
          </div>
        </div>
      )}
    </div>
  );
}
