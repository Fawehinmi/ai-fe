import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft } from "./icons";

/** A bordered list of rows. Put a RowLink inside each li. */
export function List({ className, ...props }: ComponentProps<"ul">) {
  return <ul className={cn("divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface", className)} {...props} />;
}

export const rowClasses = "flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted focus-visible:-outline-offset-2";

export function RowLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={cn(rowClasses, className)} {...props} />;
}

/** Name on top, quieter detail below. Use inside a row. */
export function RowText({ title, detail, className }: { title: ReactNode; detail?: ReactNode; className?: string }) {
  return (
    <span className={cn("min-w-0", className)}>
      <span className="block font-medium text-foreground">{title}</span>
      {detail && <span className="mt-0.5 block text-sm text-muted-foreground">{detail}</span>}
    </span>
  );
}

export function BackLink({ className, children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn("mb-4 inline-flex items-center gap-1 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground", className)}
      {...props}
    >
      <ChevronLeft className="-ml-1 size-4" />
      {children}
    </Link>
  );
}
