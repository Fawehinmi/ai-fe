import type { Metadata } from "next";
import { SitePage } from "@/components/site/SiteChrome";
import { ContactForm } from "@/components/site/ContactForm";
import { getSite, whatsappLink } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Contact AI-BBI",
  description: "Call, chat on WhatsApp, or send us a message.",
};

const textLink = "text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground";

export default async function ContactPage() {
  const site = await getSite();
  const institute = site?.institute ?? {};
  const whatsapp = whatsappLink(institute.whatsapp);

  return (
    <SitePage title="Contact us" intro="Questions about a programme, fees or the robotics bootcamp? Send a message, call, or chat on WhatsApp.">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
        <ContactForm />
        <dl className="space-y-6 lg:pt-1">
          {institute.address && (
            <div>
              <dt className="text-sm text-muted-foreground">Visit</dt>
              <dd className="mt-1 text-foreground">{institute.address}</dd>
              {institute.mapUrl && (
                <dd className="mt-1">
                  <a href={institute.mapUrl} target="_blank" rel="noreferrer" className={textLink}>
                    Open in Maps
                  </a>
                </dd>
              )}
            </div>
          )}
          {(institute.phone || whatsapp) && (
            <div>
              <dt className="text-sm text-muted-foreground">Call or chat</dt>
              {institute.phone && (
                <dd className="mt-1">
                  <a href={`tel:${institute.phone.replace(/\s/g, "")}`} className="tabular-nums text-foreground hover:underline hover:underline-offset-4">
                    {institute.phone}
                  </a>
                </dd>
              )}
              {whatsapp && (
                <dd className="mt-1">
                  <a href={whatsapp} target="_blank" rel="noreferrer" className={textLink}>
                    Chat on WhatsApp
                  </a>
                </dd>
              )}
            </div>
          )}
          {institute.contactEmail && (
            <div>
              <dt className="text-sm text-muted-foreground">Email</dt>
              <dd className="mt-1">
                <a href={`mailto:${institute.contactEmail}`} className="break-words text-foreground hover:underline hover:underline-offset-4">
                  {institute.contactEmail}
                </a>
              </dd>
            </div>
          )}
        </dl>
      </div>
    </SitePage>
  );
}
