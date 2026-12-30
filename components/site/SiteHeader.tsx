import { auth } from "@/auth";
import { Logo } from "@/components/ui/Logo";
import { homePathFor } from "@/lib/routes";
import { SiteNav } from "./SiteNav";

export async function SiteHeader() {
  const session = await auth();
  const account = session ? { href: homePathFor(session), label: "Go to your dashboard" } : null;
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Logo href="/" size={28} />
        <SiteNav account={account} />
      </div>
    </header>
  );
}
