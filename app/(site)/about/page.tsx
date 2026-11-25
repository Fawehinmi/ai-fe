import type { Metadata } from "next";
import { SiteHeading, SitePage } from "@/components/site/SiteChrome";
import { SiteMarkdown } from "@/components/site/SiteMarkdown";
import { getSite } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "About AI-BBI",
  description: "Why AI-BBI exists, how we teach, and our lab in Lekki, Lagos.",
};

export default async function AboutPage() {
  const site = await getSite();
  return (
    <SitePage narrow>
      <SiteHeading title={`About ${site?.institute.instituteName || "AI-BBI"}`} intro={site?.institute.tagline} />
      <SiteMarkdown source={site?.content.about ?? ""} />
    </SitePage>
  );
}
