import { ChevronDown } from "@/components/ui/icons";
import { faqs } from "@/content/landing";
import { siteConfig } from "@/lib/site-config";

export default function FAQ() {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-border bg-surface">
      <div className="page-width grid gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Questions</h2>
          <p className="mt-3 max-w-sm text-muted-foreground">
            Something else on your mind? Email{" "}
            <a href={`mailto:${siteConfig.contactEmail}`} className="font-medium text-primary underline underline-offset-4">
              {siteConfig.contactEmail}
            </a>
            .
          </p>
        </div>

        <div className="divide-y divide-border border-y border-border">
          {faqs.map((faq, index) => (
            <details key={faq.question} className="group" open={index === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-medium text-foreground [&::-webkit-details-marker]:hidden">
                {faq.question}
                <ChevronDown className="size-5 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="max-w-2xl pb-5 pr-8 text-sm text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
