import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;
  tone?: "primary" | "success";
  size?: "sm" | "md";
  label?: string;
  className?: string;
}

export function Progress({ value, tone = "primary", size = "sm", label, className }: ProgressProps) {
  const percent = Math.max(0, Math.min(100, Math.round(value || 0)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn("w-full overflow-hidden rounded-full bg-muted", size === "sm" ? "h-1.5" : "h-2.5", className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", tone === "success" ? "bg-success" : "bg-primary")}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
