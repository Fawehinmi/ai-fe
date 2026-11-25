import type { Metadata } from "next";
import { SiteHeading, SitePage } from "@/components/site/SiteChrome";
import { SiteMarkdown } from "@/components/site/SiteMarkdown";
import { getSite, longDate } from "@/lib/site-data";

export const metadata: Metadata = { title: "Terms of use | AI-BBI" };

export default async function LegalPage() {
  const site = await getSite();
  const updated = site?.content.updatedAt;
  return (
    <SitePage narrow>
      <SiteHeading title="Terms of use" intro={updated ? `Last updated ${longDate(updated)}` : undefined} />
      <SiteMarkdown source={(site?.content.legal.terms ?? "").replace(/^## .*\n+/, "")} />
    </SitePage>
  );
}
