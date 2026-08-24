"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getDailyStreak, recordDailyStreak, type StreakData } from "@/lib/api/streak";

interface StreakContextValue {
  streak: StreakData | null;
  loading: boolean;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  refreshStreak: () => Promise<void>;
}

const StreakContext = createContext<StreakContextValue | undefined>(undefined);

export function StreakProvider({ children }: { children: React.ReactNode }) {
  const [streak, setStreak] = useState<StreakData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const initStreak = useCallback(async () => {
    try {
      // Record today's login streak
      const data = await recordDailyStreak();
      setStreak(data);

      const todayStr = new Date().toISOString().slice(0, 10);
      const storageKey = `streak_popup_viewed_${todayStr}`;
      const hasViewedToday = typeof window !== "undefined" && window.localStorage.getItem(storageKey);

      // If user has an active streak (>= 1) and hasn't seen the popup today, show modal
      if (data.streakCount >= 1 && !hasViewedToday) {
        setIsModalOpen(true);
        if (typeof window !== "undefined") {
          window.localStorage.setItem(storageKey, "true");
        }
      }
    } catch (err) {
      console.warn("Could not sync daily streak:", err);
      // Fallback: attempt getDailyStreak
      try {
        const fallback = await getDailyStreak();
        setStreak(fallback);
      } catch {
        // user might not be logged in or guest
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshStreak = useCallback(async () => {
    try {
      const data = await getDailyStreak();
      setStreak(data);
    } catch (err) {
      console.error("Failed to refresh streak:", err);
    }
  }, []);

  useEffect(() => {
    initStreak();
  }, [initStreak]);

  return (
    <StreakContext.Provider
      value={{
        streak,
        loading,
        isModalOpen,
        setIsModalOpen,
        refreshStreak,
      }}
    >
      {children}
    </StreakContext.Provider>
  );
}

export function useStreak() {
  const context = useContext(StreakContext);
  if (!context) {
    throw new Error("useStreak must be used within a StreakProvider");
  }
  return context;
}
