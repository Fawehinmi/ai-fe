"use client";

import React from "react";
import Link from "next/link";
import { useStreak } from "./StreakContext";

export default function StreakModal() {
  const { streak, isModalOpen, setIsModalOpen } = useStreak();

  if (!isModalOpen || !streak || streak.streakCount <= 0) {
    return null;
  }

  const streakCount = streak.streakCount;
  const longestStreak = streak.longestStreak || streakCount;

  // Custom motivational copy based on streak tier
  let title = "Streak Active!";
  let subtitle = "You're building momentum!";
  let message = "Log in and learn every day to keep your streak going and master new skills faster.";

  if (streakCount === 1) {
    title = "Day 1 Streak Started!";
    subtitle = "The journey to mastery begins today.";
    message = "You've sparked the flame! Come back tomorrow to build your streak and establish an unstoppable daily learning habit.";
  } else if (streakCount >= 2 && streakCount < 7) {
    title = `${streakCount}-Day Streak Active! 🔥`;
    subtitle = "You're on fire!";
    message = "Consistency is the secret weapon to mastering AI. Keep your momentum strong by tackling your lessons today!";
  } else if (streakCount >= 7 && streakCount < 14) {
    title = `${streakCount}-Day Streak! 🚀`;
    subtitle = "Over a full week of consistent learning!";
    message = "Incredible dedication! You are developing powerful daily study habits that will set you apart. Keep pushing forward!";
  } else {
    title = `${streakCount}-Day Streak! 🏆`;
    subtitle = "Legendary Dedication!";
    message = "You're among the most dedicated learners on the platform. Every day brings you closer to your breakthrough goals.";
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(245,158,11,0.2)] text-center overflow-hidden">
        {/* Glowing Background Radial */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 bg-gradient-to-b from-amber-500/20 via-orange-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          id="close-streak-modal-btn"
          onClick={() => setIsModalOpen(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 transition-colors"
          aria-label="Close"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Flame Badge Graphic */}
        <div className="relative mx-auto mb-5 w-24 h-24 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-500/30 to-orange-500/30 blur-xl animate-pulse" />
          <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-orange-500/20 to-red-500/20 border border-amber-500/40 flex items-center justify-center shadow-inner">
            <span className="text-4xl select-none filter drop-shadow-[0_0_12px_rgba(245,158,11,0.8)] animate-bounce">
              🔥
            </span>
          </div>
          <div className="absolute -bottom-2 bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-black text-xs px-2.5 py-0.5 rounded-full shadow-lg">
            {streakCount} {streakCount === 1 ? "DAY" : "DAYS"}
          </div>
        </div>

        {/* Content */}
        <h2 className="text-2xl font-extrabold text-white tracking-tight">{title}</h2>
        <p className="text-sm font-semibold text-amber-400 mt-1">{subtitle}</p>
        <p className="text-xs text-slate-300 mt-3 leading-relaxed max-w-sm mx-auto">{message}</p>

        {/* Streak Stats Box */}
        <div className="mt-6 grid grid-cols-2 gap-3 p-3.5 bg-slate-950/60 border border-slate-800 rounded-2xl">
          <div className="text-center">
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Current Streak</p>
            <p className="text-lg font-black text-amber-400 font-mono mt-0.5">{streakCount} Days</p>
          </div>
          <div className="text-center border-l border-slate-800/80">
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Personal Best</p>
            <p className="text-lg font-black text-indigo-400 font-mono mt-0.5">{longestStreak} Days</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all duration-150"
          >
            Got it, thanks!
          </button>
          <Link
            href="/courses"
            onClick={() => setIsModalOpen(false)}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 text-xs font-black shadow-lg shadow-orange-500/25 transition-all duration-150 flex items-center justify-center gap-1.5"
          >
            Keep Learning &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
