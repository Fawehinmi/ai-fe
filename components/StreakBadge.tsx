"use client";

import { Flame } from "@/components/ui/icons";
import { plural } from "@/lib/utils";
import { useStreak } from "./StreakContext";

/** Streak count in the top bar. Opens the streak details. */
export default function StreakBadge() {
  const { streak, loading, setIsModalOpen } = useStreak();

  if (loading) return <span aria-hidden="true" className="h-10 w-24 animate-pulse rounded-md bg-muted" />;

  const count = streak?.streakCount ?? 0;
  const label = count > 0 ? `${plural(count, "day")} streak. View details` : "No streak yet. View details";

  return (
    <button
      type="button"
      onClick={() => setIsModalOpen(true)}
      aria-label={label}
      title={label}
      className="inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm tabular-nums text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      <Flame />
      {count > 0 ? (
        <>
          {count}
          <span className="-ml-1 hidden sm:inline">{count === 1 ? "day" : "days in a row"}</span>
        </>
      ) : (
        <span className="hidden sm:inline">No streak yet</span>
      )}
    </button>
  );
}
