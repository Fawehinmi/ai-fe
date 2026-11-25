"use client";

import { useState } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ButtonLink, Dialog, IconButton, Logo } from "@/components/ui";
import { Menu } from "@/components/ui/icons";

const links = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Courses", href: "#courses" },
  { label: "Questions", href: "#faq" },
];

export default function Navbar({ signedIn, homeHref }: { signedIn: boolean; homeHref: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const homeLabel = homeHref === "/admin" ? "Open admin" : "Go to dashboard";
  const close = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="page-width flex h-16 items-center gap-8">
        <Logo />

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-6">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden items-center gap-2 sm:flex">
            {signedIn ? (
              <ButtonLink href={homeHref}>{homeLabel}</ButtonLink>
            ) : (
              <>
                <ButtonLink href="/signin" variant="ghost">
                  Sign in
                </ButtonLink>
                <ButtonLink href="/signup">Get started</ButtonLink>
              </>
            )}
          </div>
          <IconButton label="Open menu" icon={<Menu className="size-5" />} onClick={() => setMenuOpen(true)} className="-mr-2 md:hidden" />
        </div>
      </div>

      <Dialog
        open={menuOpen}
        onClose={close}
        placement="right"
        size="sm"
        title="Menu"
        footer={
          signedIn ? (
            <ButtonLink href={homeHref} fullWidth onClick={close}>
              {homeLabel}
            </ButtonLink>
          ) : (
            <div className="grid w-full gap-3">
              <ButtonLink href="/signup" fullWidth>
                Get started
              </ButtonLink>
              <ButtonLink href="/signin" variant="secondary" fullWidth>
                Sign in
              </ButtonLink>
            </div>
          )
        }
      >
        <nav aria-label="Sections">
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={close} className="block border-b border-border py-3.5 text-base font-medium text-foreground">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Dialog>
    </header>
  );
}
