export interface StreakData {
  streakCount: number;
  longestStreak: number;
  lastStreakDate: string | null;
  streakHistory: string[];
  isNewStreakToday?: boolean;
}

/**
 * Fetch current streak data for authenticated student.
 */
export async function getDailyStreak(): Promise<StreakData> {
  const res = await fetch("/api/student/streak");
  if (!res.ok) {
    throw new Error("Failed to fetch streak data");
  }
  return res.json();
}

/**
 * Record / sync daily login streak for authenticated student.
 */
export async function recordDailyStreak(): Promise<StreakData> {
  const res = await fetch("/api/student/streak", {
    method: "POST",
  });
  if (!res.ok) {
    throw new Error("Failed to record streak");
  }
  return res.json();
}
