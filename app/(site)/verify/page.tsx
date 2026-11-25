import type { Metadata } from "next";
import { SiteHeading, SitePage } from "@/components/site/SiteChrome";

export const metadata: Metadata = { title: "Check a certificate | AI-BBI" };

export default function VerifyPage() {
  return (
    <SitePage narrow>
      <SiteHeading
        title="Check a certificate"
        intro="Every AI-BBI certificate has its own number. Checking certificates opens here when the first ones are issued."
      />
    </SitePage>
  );
}
