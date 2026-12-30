import Link from "next/link";
import { getSite, whatsappLink } from "@/lib/site-data";

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  linkedin: "LinkedIn",
  x: "X",
  facebook: "Facebook",
  youtube: "YouTube",
  tiktok: "TikTok",
};

const COLUMNS = [
  {
    title: "Learn",
    links: [
      { href: "/programmes", label: "Programmes" },
      { href: "/short-courses", label: "Short courses" },
      { href: "/admissions", label: "Admissions" },
      { href: "/faq", label: "FAQs" },
    ],
  },
  {
    title: "AI-BBI",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/verify", label: "Check a certificate" },
    ],
  },
  {
    title: "Policies",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/refunds", label: "Refunds" },
    ],
  },
];

export async function SiteFooter() {
  const site = await getSite();
  const institute = site?.institute ?? {};
  const name = institute.instituteName || "AI-BBI";
  const whatsapp = whatsappLink(institute.whatsapp);
  const socials = Object.entries(institute.socials ?? {}).filter(([, url]) => url);

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-3 text-sm">
          <p className="text-base font-semibold text-foreground">{name}</p>
          {institute.tagline && <p className="text-muted-foreground">{institute.tagline}</p>}
          {institute.address && (
            <p className="text-muted-foreground">
              {institute.mapUrl ? (
                <a href={institute.mapUrl} target="_blank" rel="noreferrer" className="hover:text-foreground">
                  {institute.address}
                </a>
              ) : (
                institute.address
              )}
            </p>
          )}
          <ul className="space-y-1">
            {institute.phone && (
              <li>
                <a href={`tel:${institute.phone.replace(/\s/g, "")}`} className="text-muted-foreground hover:text-foreground">
                  {institute.phone}
                </a>
              </li>
            )}
            {whatsapp && (
              <li>
                <a href={whatsapp} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground">
                  Chat on WhatsApp
                </a>
              </li>
            )}
            {institute.contactEmail && (
              <li>
                <a href={`mailto:${institute.contactEmail}`} className="text-muted-foreground hover:text-foreground">
                  {institute.contactEmail}
                </a>
              </li>
            )}
          </ul>
        </div>

        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title} className="text-sm">
            <p className="mb-3 font-medium text-foreground">{column.title}</p>
            <ul className="space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-muted-foreground hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            {name}, {new Date().getFullYear()}
          </p>
          {socials.length > 0 && (
            <ul className="flex flex-wrap gap-4">
              {socials.map(([key, url]) => (
                <li key={key}>
                  <a href={url} target="_blank" rel="noreferrer" className="hover:text-foreground">
                    {SOCIAL_LABELS[key] ?? key}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
