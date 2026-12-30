import Link from "next/link";
import type { ReactNode } from "react";

export function Section({ title, action, children }: { title: string; action?: { href: string; label: string }; children: ReactNode }) {
  return (
    <section aria-label={title} className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {action && <Link href={action.href} className="text-sm font-medium text-primary underline-offset-4 hover:underline">{action.label}</Link>}
      </div>
      {children}
    </section>
  );
}

export function Bar({ percent, tone = "primary" }: { percent: number; tone?: "primary" | "success" | "danger" }) {
  const colour = tone === "success" ? "bg-success" : tone === "danger" ? "bg-danger" : "bg-primary";
  return (
    <span aria-hidden="true" className="block h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <span className={`block h-full ${colour}`} style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
    </span>
  );
}
