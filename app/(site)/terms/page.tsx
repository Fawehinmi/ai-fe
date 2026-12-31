import type { Metadata } from "next";
import { PolicyPage } from "@/components/site/PolicyPage";

export const metadata: Metadata = { title: "Terms of use | AI-BBI" };

export default function TermsPage() {
  return <PolicyPage policy="terms" />;
}
