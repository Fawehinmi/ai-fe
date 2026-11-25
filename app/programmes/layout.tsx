import type { ReactNode } from "react";
import { SiteChrome } from "@/components/site/SiteChrome";

export default function ProgrammesLayout({ children }: { children: ReactNode }) {
  return (
    <SiteChrome>
      <div className="page-width py-10 sm:py-14">{children}</div>
    </SiteChrome>
  );
}
