import type { Metadata } from "next";
import { PolicyPage } from "@/components/site/PolicyPage";

export const metadata: Metadata = { title: "Privacy notice | AI-BBI" };

export default function PrivacyPage() {
  return <PolicyPage policy="privacy" />;
}
