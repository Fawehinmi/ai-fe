import type { ReactNode } from "react";
import { SiteChrome } from "@/components/site/SiteChrome";

export default function ProgrammesLayout({ children }: { children: ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
