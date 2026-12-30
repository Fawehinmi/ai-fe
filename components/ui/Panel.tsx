import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The exercise-book page: ruled blue with a red margin line. It is the one
 * bright thing on a screen, so use it once, for what the learner came to do.
 * Buttons on it use the "panel" and "panel-outline" variants.
 */
export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn("ruled rounded-xl bg-panel py-6 pl-9 pr-5 text-panel-foreground sm:py-7 sm:pl-10 sm:pr-8", className)}
      {...props}
    />
  );
}

/** Progress drawn in white on the panel, with an optional mark such as the pass mark. */
export function PanelBar({ value, mark, label, className }: { value: number; mark?: number; label: string; className?: string }) {
  const percent = Math.max(0, Math.min(100, Math.round(value || 0)));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className={cn("relative h-1.5 rounded-full bg-white/25", className)}>
      <span className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${percent}%` }} />
      {mark !== undefined && <span className="absolute -top-1.5 h-4.5 w-0.5 bg-panel-muted" style={{ left: `${mark}%` }} />}
    </div>
  );
}

/** A row of plain numbers with labels, in one box. */
export function Facts({ items, className }: { items: { label: ReactNode; value: ReactNode }[]; className?: string }) {
  return (
    <dl className={cn("flex flex-wrap gap-x-10 gap-y-4 rounded-lg border border-border bg-surface px-5 py-4", className)}>
      {items.map((item, index) => (
        <div key={index}>
          <dt className="text-sm text-muted-foreground">{item.label}</dt>
          <dd className="mt-0.5 font-medium tabular-nums text-foreground">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
