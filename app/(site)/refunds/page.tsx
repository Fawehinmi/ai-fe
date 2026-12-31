import type { Metadata } from "next";
import { PolicyPage } from "@/components/site/PolicyPage";

export const metadata: Metadata = { title: "Refund policy | AI-BBI" };

export default function RefundsPage() {
  return <PolicyPage policy="refunds" />;
}
