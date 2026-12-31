import Link from "next/link";
import { SiteChrome, SitePage } from "@/components/site/SiteChrome";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <SiteChrome>
      <SitePage title="This page doesn't exist" intro="The address may be mistyped, or the page may have moved.">
        <div className="flex flex-wrap items-center gap-6">
          <ButtonLink href="/" size="lg">
            Go to the home page
          </ButtonLink>
          <Link href="/contact" className="font-medium text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground">
            Contact us
          </Link>
        </div>
      </SitePage>
    </SiteChrome>
  );
}
