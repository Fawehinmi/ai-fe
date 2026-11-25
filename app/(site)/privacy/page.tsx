import type { Metadata } from "next";
import { SiteHeading, SitePage } from "@/components/site/SiteChrome";
import { SiteMarkdown } from "@/components/site/SiteMarkdown";
import { getSite, longDate } from "@/lib/site-data";

export const metadata: Metadata = { title: "Privacy notice | AI-BBI" };

export default async function LegalPage() {
  const site = await getSite();
  const updated = site?.content.updatedAt;
  return (
    <SitePage narrow>
      <SiteHeading title="Privacy notice" intro={updated ? `Last updated ${longDate(updated)}` : undefined} />
      <SiteMarkdown source={(site?.content.legal.privacy ?? "").replace(/^## .*\n+/, "")} />
    </SitePage>
  );
}
