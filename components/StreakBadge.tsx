"use client";

import { Flame } from "@/components/ui/icons";
import { cn, plural } from "@/lib/utils";
import { useStreak } from "./StreakContext";

/** Streak count in the top bar. Opens the streak details. */
export default function StreakBadge() {
  const { streak, loading, setIsModalOpen } = useStreak();

  if (loading) return <span aria-hidden="true" className="h-9 w-16 animate-pulse rounded-full bg-muted" />;

  const count = streak?.streakCount ?? 0;
  const label = count > 0 ? `${plural(count, "day")} streak. View details` : "No streak yet. View details";

  return (
    <button
      type="button"
      onClick={() => setIsModalOpen(true)}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold tabular-nums transition-colors",
        count > 0
          ? "border-primary/30 bg-primary-soft text-primary hover:border-primary/60"
          : "border-border bg-surface text-muted-foreground hover:text-foreground"
      )}
    >
      <Flame />
      {count}
    </button>
  );
}
