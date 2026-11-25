import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Logo, PathStep, PathSteps } from "@/components/ui";
import { hero, heroPath } from "@/content/landing";
import { siteConfig } from "@/lib/site-config";

/** Two-panel layout for sign in and sign up. The left panel hides on small screens. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="hidden flex-col justify-between gap-10 border-r border-border bg-surface p-10 lg:flex xl:p-12">
        <Logo />
        <div className="max-w-sm">
          <p className="text-2xl font-semibold tracking-tight text-foreground">{hero.title}</p>
          <PathSteps className="mt-10" label="Example learning path">
            {heroPath.steps.map((step) => (
              <PathStep key={step.title} status={step.status} size="sm">
                <p className="text-sm font-medium leading-5 text-foreground">{step.title}</p>
                <p className="text-sm text-muted-foreground">{step.detail}</p>
              </PathStep>
            ))}
          </PathSteps>
        </div>
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {siteConfig.name}
        </p>
      </aside>

      <div className="flex min-w-0 flex-col">
        <div className="flex h-16 shrink-0 items-center px-4 sm:px-6">
          <Logo className="lg:hidden" />
          <ThemeToggle className="ml-auto" />
        </div>
        <main id="main-content" className="flex flex-1 items-start justify-center px-4 pb-16 pt-6 sm:items-center sm:px-6 sm:pt-0">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
    </div>
  );
}
