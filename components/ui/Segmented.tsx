import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SegmentOption<T extends string> {
  value: T;
  label: ReactNode;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: readonly SegmentOption<T>[];
  label: string;
  className?: string;
}

/** Pick one of a few options, e.g. question type. */
export function SegmentedControl<T extends string>({ value, onChange, options, label, className }: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn("inline-flex rounded-md border border-border bg-muted p-1", className)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-8 rounded-[0.3rem] px-3 text-sm font-medium transition-colors",
              active ? "bg-surface text-foreground shadow-raised" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

type ChipProps = ComponentProps<"button"> & { selected?: boolean; count?: number };

/** Toggleable pill for filters and multi-select lists. */
export function Chip({ selected = false, count, className, children, type = "button", ...props }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-3 text-sm font-medium transition-colors",
        selected
          ? "border-transparent bg-primary-soft text-foreground"
          : "border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground",
        className
      )}
      {...props}
    >
      {children}
      {count !== undefined && <span className="tabular-nums opacity-75">{count}</span>}
    </button>
  );
}
