import { request } from "./http";

export interface StreakData {
  streakCount: number;
  longestStreak: number;
  lastStreakDate: string | null;
  streakHistory: string[];
  isNewStreakToday?: boolean;
}

/** Current streak for the signed-in learner. */
export function getDailyStreak(): Promise<StreakData> {
  return request<StreakData>("/api/student/streak", undefined, "Your streak couldn't be loaded.");
}

/** Records today's visit and returns the updated streak. */
export function recordDailyStreak(): Promise<StreakData> {
  return request<StreakData>("/api/student/streak", { method: "POST" }, "Your streak couldn't be updated.");
}
