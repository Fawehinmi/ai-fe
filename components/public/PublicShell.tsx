"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ButtonLink } from "@/components/ui";
import { Logo } from "@/components/ui/Logo";
import { homePathFor } from "@/lib/routes";
import { siteConfig } from "@/lib/site-config";

export function PublicShell({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-border bg-surface">
        <div className="page-width flex h-16 items-center gap-6">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-5 text-sm font-medium sm:flex">
            <Link href="/programmes" className="text-muted-foreground hover:text-foreground">
              Programmes
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            {status === "loading" ? null : session ? (
              <ButtonLink href={homePathFor(session)} size="sm">
                Your dashboard
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/signin" variant="ghost" size="sm">
                  Sign in
                </ButtonLink>
                <ButtonLink href="/signup" size="sm" className="hidden sm:inline-flex">
                  Create account
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-border">
        <div className="page-width flex flex-col gap-2 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <span>
            {siteConfig.name}, {new Date().getFullYear()}
          </span>
          <Link href="/programmes" className="hover:text-foreground">
            Programmes
          </Link>
        </div>
      </footer>
    </div>
  );
}
