import type { Metadata } from "next";
import { SiteHeading, SitePage } from "@/components/site/SiteChrome";
import { VerifyForm } from "@/components/site/VerifyForm";

export const metadata: Metadata = { title: "Check a certificate | AI-BBI", description: "Check that an AI-BBI certificate is real, using the code printed on it." };

export default function VerifyPage() {
  return (
    <SitePage narrow>
      <SiteHeading title="Check a certificate" intro="Every AI-BBI certificate has a verification code, printed at the bottom right. Enter it to see who it was issued to and whether it is valid." />
      <VerifyForm />
    </SitePage>
  );
}
