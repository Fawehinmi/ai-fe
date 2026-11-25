"use client";

import { Card } from "@/components/ui/Card";
import { Check, Flame } from "@/components/ui/icons";
import { cn, plural } from "@/lib/utils";
import { useStreak } from "./StreakContext";

function lastSevenDays(history: string[], count: number) {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const iso = date.toISOString().slice(0, 10);
    const isToday = index === 6;
    return {
      iso,
      isToday,
      short: date.toLocaleDateString("en-GB", { weekday: "short" }),
      long: date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" }),
      active: history.includes(iso) || (isToday && count > 0),
    };
  });
}

/** Daily streak with the last seven days, shown on the dashboard. */
export default function StreakCard() {
  const { streak, loading } = useStreak();

  if (loading) {
    return (
      <Card>
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="size-12 animate-pulse rounded-full bg-muted" />
          <div className="flex-1 space-y-2">
            <span aria-hidden="true" className="block h-4 w-40 animate-pulse rounded bg-muted" />
            <span aria-hidden="true" className="block h-4 w-64 max-w-full animate-pulse rounded bg-muted" />
          </div>
        </div>
      </Card>
    );
  }

  const count = streak?.streakCount ?? 0;
  const best = Math.max(streak?.longestStreak ?? 0, count);
  const days = lastSevenDays(streak?.streakHistory ?? [], count);

  return (
    <Card>
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <span
            className={cn(
              "grid size-12 shrink-0 place-items-center rounded-full",
              count > 0 ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"
            )}
          >
            <Flame className="size-6" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">{count > 0 ? `${plural(count, "day")} in a row` : "Start a streak today"}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {count > 0
                ? `Your best run is ${plural(best, "day")}. Come back tomorrow to keep it going.`
                : "Come back every day to build a learning habit."}
            </p>
          </div>
        </div>

        <ol aria-label="Last 7 days" className="flex items-end gap-2">
          {days.map((day) => (
            <li key={day.iso} className="flex flex-col items-center gap-1.5">
              <span className={cn("text-xs", day.isToday ? "font-semibold text-foreground" : "text-muted-foreground")}>
                {day.isToday ? "Today" : day.short}
              </span>
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-md",
                  day.active ? "bg-primary text-primary-foreground" : day.isToday ? "border-2 border-dashed border-primary/50" : "bg-muted"
                )}
              >
                {day.active && <Check className="size-4" strokeWidth={2.5} />}
                <span className="sr-only">{`${day.long}: ${day.active ? "active" : "no activity"}`}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}
