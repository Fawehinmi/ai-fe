import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Tables become stacked rows on phones. Give each TD a `label` and it
 * shows as "Label ... value" below 768px.
 */
export function Table({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-lg border border-border bg-surface", className)}>
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return <thead className="hidden border-b border-border bg-muted md:table-header-group">{children}</thead>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-border">{children}</tbody>;
}

export function TH({ children, align = "left", className }: { children?: ReactNode; align?: "left" | "right"; className?: string }) {
  return (
    <th scope="col" className={cn("px-4 py-3 text-xs font-medium text-muted-foreground", align === "right" ? "text-right" : "text-left", className)}>
      {children}
    </th>
  );
}

export function TR({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("block px-4 py-3 transition-colors md:table-row md:p-0 md:hover:bg-muted/50", className)} {...props} />;
}

type TDProps = ComponentProps<"td"> & { label?: string; align?: "left" | "right" };

export function TD({ label, align = "left", className, children, ...props }: TDProps) {
  return (
    <td
      data-label={label}
      className={cn(
        "md:table-cell md:px-4 md:py-3 md:align-middle",
        label
          ? "flex items-center justify-between gap-4 py-1 before:shrink-0 before:text-xs before:font-medium before:text-muted-foreground before:content-[attr(data-label)] md:before:content-none"
          : "block py-1",
        align === "right" && "md:text-right",
        className
      )}
      {...props}
    >
      {children}
    </td>
  );
}
