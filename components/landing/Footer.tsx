import Link from "next/link";
import { Logo } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";

const columns = [
  {
    heading: "Learn",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Features", href: "/#features" },
      { label: "Courses", href: "/#courses" },
      { label: "Questions", href: "/#faq" },
    ],
  },
  {
    heading: "Account",
    links: [
      { label: "Sign in", href: "/signin" },
      { label: "Create account", href: "/signup" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();
  const { termsUrl, privacyUrl } = siteConfig.legal;

  return (
    <footer className="border-t border-border bg-surface">
      <div className="page-width grid gap-10 py-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">{siteConfig.description}</p>
        </div>

        {columns.map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="text-sm font-semibold text-foreground">{column.heading}</h2>
            <ul className="mt-4 space-y-3">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="text-sm font-semibold text-foreground">Contact</h2>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="mt-4 inline-block rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            {siteConfig.contactEmail}
          </a>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="page-width flex flex-col gap-3 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {siteConfig.name}
          </p>
          {(termsUrl || privacyUrl) && (
            <div className="flex gap-6">
              {termsUrl && (
                <Link href={termsUrl} className="hover:text-foreground">
                  Terms
                </Link>
              )}
              {privacyUrl && (
                <Link href={privacyUrl} className="hover:text-foreground">
                  Privacy
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
