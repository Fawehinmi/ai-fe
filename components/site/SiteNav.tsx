"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/programmes", label: "Programmes" },
  { href: "/short-courses", label: "Short courses" },
  { href: "/admissions", label: "Admissions" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteNav({ account }: { account: { href: string; label: string } | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <nav aria-label="Main" className="hidden flex-1 items-center gap-1 lg:flex">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active(link.href) ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-2 text-sm transition-colors",
              active(link.href) ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="ml-auto hidden items-center gap-2 lg:flex">
        {account ? (
          <ButtonLink href={account.href} variant="secondary">{account.label}</ButtonLink>
        ) : (
          <>
            <Link href="/signin" className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
              Sign in
            </Link>
            <ButtonLink href="/programmes" variant="secondary">
              Apply
            </ButtonLink>
          </>
        )}
      </div>

      <button
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen((value) => !value)}
        className="ml-auto rounded-md border border-border h-10 px-4 text-sm font-medium text-foreground lg:hidden"
      >
        {open ? "Close" : "Menu"}
      </button>

      {open && (
        <div id="site-menu" className="absolute inset-x-0 top-16 border-b border-border bg-surface px-4 pb-6 pt-2 shadow-overlay lg:hidden">
          <nav aria-label="Main" className="flex flex-col">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active(link.href) ? "page" : undefined}
                className={cn("border-b border-border py-3 text-base", active(link.href) ? "font-medium text-foreground" : "text-foreground")}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            {account ? (
              <ButtonLink href={account.href}>{account.label}</ButtonLink>
            ) : (
              <>
                <ButtonLink href="/programmes">Apply</ButtonLink>
                <ButtonLink href="/signin" variant="secondary">
                  Sign in
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
