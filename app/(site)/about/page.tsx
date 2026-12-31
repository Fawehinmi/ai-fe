import type { Metadata } from "next";
import { SiteArticle } from "@/components/site/SiteArticle";
import { SitePage } from "@/components/site/SiteChrome";
import { getSite } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "About AI-BBI",
  description: "Why AI-BBI exists and how we teach.",
};

export default async function AboutPage() {
  const site = await getSite();
  return (
    <SitePage title={`About ${site?.institute.instituteName || "AI-BBI"}`} intro={site?.institute.tagline}>
      <SiteArticle source={site?.content.about ?? ""} />
    </SitePage>
  );
}
