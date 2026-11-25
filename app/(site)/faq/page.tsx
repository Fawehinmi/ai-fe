import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeading, SitePage } from "@/components/site/SiteChrome";
import { SiteMarkdown } from "@/components/site/SiteMarkdown";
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
    <SitePage narrow>
      <SiteHeading title="Questions and answers" intro="If your question isn't here, send us a message and we'll answer it." />
      <div className="space-y-10">
        {GROUPS.map((group) => {
          const items = faqs.filter((faq) => (faq.group ?? "general") === group.key);
          if (!items.length) return null;
          return (
            <section key={group.key} aria-labelledby={`faq-${group.key}`}>
              <h2 id={`faq-${group.key}`} className="mb-3 text-xl font-semibold text-foreground">
                {group.title}
              </h2>
              <div className="divide-y divide-border border-y border-border">
                {items.map((faq) => (
                  <details key={faq.question} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-medium text-foreground">
                      {faq.question}
                      <span aria-hidden="true" className="text-muted-foreground transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <SiteMarkdown source={faq.answer} className="mt-2 text-muted-foreground" />
                  </details>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <p className="mt-12 text-muted-foreground">
        Still unsure?{" "}
        <Link href="/contact" className="font-medium text-primary underline underline-offset-2">
          Send us a message
        </Link>
        .
      </p>
    </SitePage>
  );
}
