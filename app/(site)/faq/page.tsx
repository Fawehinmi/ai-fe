import type { Metadata } from "next";
import Link from "next/link";
import { SitePage, SiteSection } from "@/components/site/SiteChrome";
import { SiteMarkdown } from "@/components/site/SiteMarkdown";
import { ChevronDown } from "@/components/ui/icons";
import { getSite, type FaqGroup } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Questions and answers | AI-BBI",
  description: "Fees and instalments, the placement test, what you need, certificates and the robotics bootcamp.",
};

const GROUPS: { key: FaqGroup; title: string }[] = [
  { key: "fees", title: "Fees and payment" },
  { key: "learning", title: "Learning with us" },
  { key: "certificates", title: "Certificates" },
  { key: "robotics", title: "Robotics bootcamp" },
  { key: "general", title: "Everything else" },
];

export default async function FaqPage() {
  const site = await getSite();
  const faqs = site?.content.faqs ?? [];
  return (
    <SitePage
      title="Questions and answers"
      intro={
        <>
          If your question isn&apos;t here,{" "}
          <Link href="/contact" className="text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground">
            send us a message
          </Link>{" "}
          and we&apos;ll answer it.
        </>
      }
    >
      {GROUPS.map((group) => {
        const items = faqs.filter((faq) => (faq.group ?? "general") === group.key);
        if (!items.length) return null;
        return (
          <SiteSection key={group.key} id={`faq-${group.key}`} title={group.title}>
            <div className="divide-y divide-border border-y border-border">
              {items.map((faq) => (
                <details key={faq.question} className="group">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 rounded-sm py-4 font-medium text-foreground [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <ChevronDown className="mt-0.5 size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                  </summary>
                  <SiteMarkdown source={faq.answer} className="pb-5 pr-10 text-muted-foreground" />
                </details>
              ))}
            </div>
          </SiteSection>
        );
      })}
    </SitePage>
  );
}
