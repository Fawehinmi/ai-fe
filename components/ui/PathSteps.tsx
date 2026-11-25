import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Check, Flag, Lock } from "./icons";

/**
 * The skill path: connected nodes that show progress through skills,
 * prerequisite courses or lessons. The signature element of the design.
 */
export type PathStepStatus = "done" | "current" | "upcoming" | "locked" | "goal";

const statusLabels: Record<PathStepStatus, string> = {
  done: "Completed",
  current: "In progress",
  upcoming: "Not started",
  locked: "Locked",
  goal: "Goal",
};

const nodeStyles: Record<PathStepStatus, string> = {
  done: "bg-success text-surface",
  current: "border-2 border-primary bg-surface",
  upcoming: "border-2 border-border-strong bg-surface",
  locked: "border border-warning/40 bg-warning-soft text-warning",
  goal: "bg-primary text-primary-foreground",
};

export function PathSteps({ children, label, className }: { children: ReactNode; label?: string; className?: string }) {
  return (
    <ol aria-label={label} className={cn("relative", className)}>
      {children}
    </ol>
  );
}

interface PathStepProps {
  status: PathStepStatus;
  children: ReactNode;
  size?: "sm" | "md";
  className?: string;
}

export function PathStep({ status, children, size = "md", className }: PathStepProps) {
  const small = size === "sm";
  return (
    <li
      className={cn(
        "relative last:pb-0 not-last:after:absolute not-last:after:bottom-1 not-last:after:w-0.5 not-last:after:rounded-full",
        small ? "pb-4 pl-8 not-last:after:left-[9px] not-last:after:top-6" : "pb-6 pl-10 not-last:after:left-[11px] not-last:after:top-7",
        status === "done" ? "not-last:after:bg-success" : "not-last:after:bg-border-strong",
        className
      )}
    >
      <span className={cn("absolute left-0 top-0 grid place-items-center rounded-full", small ? "size-5" : "size-6", nodeStyles[status])}>
        {status === "done" && <Check className={small ? "size-3" : "size-3.5"} strokeWidth={3} />}
        {status === "current" && <span className={cn("rounded-full bg-primary", small ? "size-1.5" : "size-2")} />}
        {status === "locked" && <Lock className={small ? "size-2.5" : "size-3"} strokeWidth={2.25} />}
        {status === "goal" && <Flag className={small ? "size-2.5" : "size-3"} strokeWidth={2.25} />}
        <span className="sr-only">{statusLabels[status]}</span>
      </span>
      <div className={small ? "min-h-5" : "min-h-6"}>{children}</div>
    </li>
  );
}
