import type { ReactNode } from "react";
import { BackLink } from "@/components/ui";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Header, page and footer for every public page */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

interface SitePageProps {
  title: string;
  intro?: ReactNode;
  back?: { href: string; label: string };
  /** Sits under the intro, inside the white opening */
  extra?: ReactNode;
  children: ReactNode;
}

/** Every public page after the home page: a white opening like the home page's, then the content. */
export function SitePage({ title, intro, back, extra, children }: SitePageProps) {
  return (
    <>
      <div className="no-print border-b border-border bg-surface">
        <header className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 lg:pb-14 lg:pt-14">
          {back && (
            <BackLink href={back.href} className="mb-6">
              {back.label}
            </BackLink>
          )}
          <h1 className="max-w-3xl text-[2rem] font-semibold leading-[1.2] tracking-[-0.01em] text-foreground lg:text-[2.75rem] lg:tracking-[-0.02em]">{title}</h1>
          {intro && <p className="mt-4 max-w-2xl text-lg leading-7 text-muted-foreground">{intro}</p>}
          {extra && <div className="mt-6">{extra}</div>}
        </header>
      </div>
      <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 lg:space-y-20 lg:py-16">{children}</div>
    </>
  );
}

/** Heading on the left, content on the right, as on the home page. */
export function SiteSection({ id, title, intro, children }: { id: string; title?: ReactNode; intro?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={title ? id : undefined} className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16">
      <div>
        {title && (
          <h2 id={id} className="scroll-mt-24 text-xl font-semibold text-foreground">
            {title}
          </h2>
        )}
        {intro && <p className="mt-2 text-muted-foreground">{intro}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
