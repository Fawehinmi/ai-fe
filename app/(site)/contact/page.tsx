import type { Metadata } from "next";
import { SiteHeading, SitePage } from "@/components/site/SiteChrome";
import { ContactForm } from "@/components/site/ContactForm";
import { getSite, whatsappLink } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Contact AI-BBI",
  description: "Call, chat on WhatsApp, visit our lab in Lekki, or send us a message.",
};

export default async function ContactPage() {
  const site = await getSite();
  const institute = site?.institute ?? {};
  const whatsapp = whatsappLink(institute.whatsapp);

  return (
    <SitePage>
      <SiteHeading title="Contact us" intro="Questions about a programme, fees or the robotics bootcamp? Send a message, call, or chat on WhatsApp." />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <ContactForm />
        <aside className="space-y-6 text-sm">
          {institute.address && (
            <div>
              <p className="font-semibold text-foreground">Visit</p>
              <p className="mt-1 text-muted-foreground">{institute.address}</p>
              {institute.mapUrl && (
                <a href={institute.mapUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block font-medium text-primary underline underline-offset-2">
                  Open in Maps
                </a>
              )}
            </div>
          )}
          {(institute.phone || whatsapp) && (
            <div>
              <p className="font-semibold text-foreground">Call or chat</p>
              {institute.phone && (
                <a href={`tel:${institute.phone.replace(/\s/g, "")}`} className="mt-1 block text-foreground hover:text-primary">
                  {institute.phone}
                </a>
              )}
              {whatsapp && (
                <a href={whatsapp} target="_blank" rel="noreferrer" className="mt-1 block font-medium text-primary underline underline-offset-2">
                  Chat on WhatsApp
                </a>
              )}
            </div>
          )}
          {institute.contactEmail && (
            <div>
              <p className="font-semibold text-foreground">Email</p>
              <a href={`mailto:${institute.contactEmail}`} className="mt-1 block text-foreground hover:text-primary">
                {institute.contactEmail}
              </a>
            </div>
          )}
        </aside>
      </div>
    </SitePage>
  );
}
