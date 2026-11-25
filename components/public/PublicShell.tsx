import type { ReactNode } from "react";
import { SiteChrome } from "@/components/site/SiteChrome";

/** Kept for older pages. The website header and footer now live in SiteChrome. */
export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <SiteChrome>
      <div className="page-width py-10 sm:py-14">{children}</div>
    </SiteChrome>
  );
}
