import Link from "next/link";
import { getSite, longDate } from "@/lib/site-data";
import { cn } from "@/lib/utils";
import { SiteArticle } from "./SiteArticle";
import { SitePage } from "./SiteChrome";

const POLICIES = [
  { key: "privacy", title: "Privacy notice" },
  { key: "terms", title: "Terms of use" },
  { key: "refunds", title: "Refund policy" },
] as const;

export async function PolicyPage({ policy }: { policy: (typeof POLICIES)[number]["key"] }) {
  const site = await getSite();
  const updated = site?.content.updatedAt;
  // The text opens with its own title, which the page already shows
  const text = (site?.content.legal[policy] ?? "").replace(/^## .*\n+/, "");
  return (
    <SitePage
      title={POLICIES.find((item) => item.key === policy)!.title}
      intro={updated ? `Last updated ${longDate(updated)}` : undefined}
      extra={
        <nav aria-label="Policies">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {POLICIES.map((item) => (
              <li key={item.key}>
                <Link
                  href={`/${item.key}`}
                  aria-current={item.key === policy ? "page" : undefined}
                  className={cn("block border-b-2 py-1 font-medium transition-colors", item.key === policy ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      }
    >
      {text ? <SiteArticle source={text} /> : <p className="text-muted-foreground">This page couldn&apos;t be loaded. Refresh it in a moment.</p>}
    </SitePage>
  );
}
