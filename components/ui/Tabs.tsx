import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The main filter or section switch of a page: a row of underlined tabs. */
export function TabBar({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("mb-5 flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--border)] [scrollbar-width:none]", className)}
    >
      {children}
    </div>
  );
}

type TabProps = ComponentProps<"button"> & { selected?: boolean; count?: number };

export function Tab({ selected = false, count, className, children, type = "button", ...props }: TabProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        "flex h-11 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 text-sm transition-colors focus-visible:-outline-offset-2",
        selected ? "border-primary font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
        className
      )}
      {...props}
    >
      {children}
      {count !== undefined && (
        <span className={cn("tabular-nums", selected ? "text-primary" : "text-faint-foreground")}>{count}</span>
      )}
    </button>
  );
}
