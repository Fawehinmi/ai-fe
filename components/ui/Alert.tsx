import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AlertCircle, AlertTriangle, CheckCircle, Info, type IconComponent } from "./icons";

type AlertTone = "info" | "success" | "warning" | "danger";

const styles: Record<AlertTone, { box: string; icon: string; Icon: IconComponent }> = {
  info: { box: "border-primary/25 bg-primary-soft", icon: "text-primary", Icon: Info },
  success: { box: "border-success/25 bg-success-soft", icon: "text-success", Icon: CheckCircle },
  warning: { box: "border-warning/30 bg-warning-soft", icon: "text-warning", Icon: AlertTriangle },
  danger: { box: "border-danger/25 bg-danger-soft", icon: "text-danger", Icon: AlertCircle },
};

interface AlertProps {
  tone?: AlertTone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}

/** Inline notice: form errors, locked courses, helpful context. */
export function Alert({ tone = "info", title, children, action, className }: AlertProps) {
  const style = styles[tone];
  const Icon = style.Icon;
  return (
    <div role={tone === "danger" ? "alert" : undefined} className={cn("flex gap-3 rounded-md border p-4 text-sm text-foreground", style.box, className)}>
      <Icon className={cn("mt-0.5 size-[18px]", style.icon)} />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn("text-muted-foreground", title ? "mt-1" : undefined)}>{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}
