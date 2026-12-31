import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Logo } from "@/components/ui";

/** Sign in and sign up: only the form, in the center of a plain page. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <div className="flex h-16 shrink-0 items-center justify-between px-4 sm:px-6">
        <Logo size={28} />
        <ThemeToggle />
      </div>
      <main id="main-content" className="flex flex-1 items-start justify-center px-4 pb-16 pt-8 sm:items-center sm:px-6 sm:pt-0">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
