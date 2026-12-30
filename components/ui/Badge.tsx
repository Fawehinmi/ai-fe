import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-muted text-muted-foreground",
  primary: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

interface BadgeProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

const dots: Record<BadgeTone, string> = {
  neutral: "bg-faint-foreground",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

/** With `dot` it is a status: a colored dot and plain text. Without, a small tag. */
export function Badge({ tone = "neutral", icon, dot = false, children, className }: BadgeProps) {
  if (dot) {
    return (
      <span className={cn("inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-sm text-foreground", className)}>
        <span aria-hidden="true" className={cn("size-2 rounded-full", dots[tone])} />
        {children}
      </span>
    );
  }
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm px-2 text-xs font-medium", tones[tone], className)}>
      {icon}
      {children}
    </span>
  );
}
