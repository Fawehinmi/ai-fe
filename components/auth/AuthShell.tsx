import type { ReactNode } from "react";
import Image from "next/image";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Logo } from "@/components/ui";
import dashboardDark from "@/public/images/auth/dashboard-dark.webp";
import dashboardLight from "@/public/images/auth/dashboard-light.webp";

const picture = "h-auto w-[116%] max-w-none";

/** Sign in and sign up: the form on white, and on wide screens the dashboard it leads to. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-surface lg:grid-cols-[minmax(28rem,5fr)_minmax(0,6fr)]">
      <div className="flex min-w-0 flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between px-4 sm:px-6 lg:px-10">
          <Logo size={28} />
          <ThemeToggle className="lg:hidden" />
        </div>
        <main id="main-content" className="flex flex-1 items-start justify-center px-4 pb-16 pt-8 sm:items-center sm:px-6 sm:pt-0">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>

      <aside className="relative hidden overflow-hidden border-l border-border bg-background lg:block">
        <ThemeToggle className="absolute right-6 top-3.5" />
        <p className="px-12 pt-24 text-2xl font-medium leading-snug text-foreground xl:px-16">
          Your lessons, classes
          <br />
          and grades in one place
        </p>
        {/* Decoration: it runs off the right and bottom edges */}
        <div aria-hidden="true" className="absolute bottom-0 left-12 right-0 top-52 overflow-hidden rounded-tl-xl border-l border-t border-border-strong/60 xl:left-16">
          <Image src={dashboardLight} alt="" sizes="55rem" className={`${picture} dark:hidden`} />
          <Image src={dashboardDark} alt="" sizes="55rem" className={`${picture} hidden dark:block`} />
        </div>
      </aside>
    </div>
  );
}
