import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Padding = "none" | "sm" | "md" | "lg";

const paddings: Record<Padding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export function Card({ padding = "md", className, ...props }: ComponentProps<"div"> & { padding?: Padding }) {
  return <div className={cn("rounded-lg border border-border bg-surface", paddings[padding], className)} {...props} />;
}

interface CardHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  titleAs?: "h2" | "h3";
  className?: string;
}

export function CardHeader({ title, description, action, titleAs = "h2", className }: CardHeaderProps) {
  const Title = titleAs;
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <Title className="text-base font-semibold text-foreground">{title}</Title>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

type StatTone = "default" | "primary" | "success" | "warning" | "danger";

const statTones: Record<StatTone, string> = {
  default: "text-foreground",
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

interface StatProps {
  label: ReactNode;
  value: ReactNode;
  icon?: ReactNode;
  hint?: ReactNode;
  tone?: StatTone;
  className?: string;
}

/** A single number with a label, e.g. total revenue. */
export function Stat({ label, value, icon, hint, tone = "default", className }: StatProps) {
  return (
    <Card padding="sm" className={className}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        {icon && <span className="text-muted-foreground">{icon}</span>}
      </div>
      <p className={cn("mt-2 text-xl font-semibold tabular-nums", statTones[tone])}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}
