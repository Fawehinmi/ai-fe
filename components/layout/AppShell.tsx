"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { LogOut, Menu, type IconComponent } from "@/components/ui/icons";
import { ArrowLeftRight } from "@/components/ui/icons-extra";
import { Logo } from "@/components/ui/Logo";
import { isStaff, rolesOf, ROLES, staffHomeFor } from "@/lib/roles";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  icon: IconComponent;
  /** Only highlight on this exact path */
  exact?: boolean;
  /** Other path prefixes that should highlight this item */
  matches?: string[];
}

interface AppShellProps {
  nav: NavItem[];
  homeHref: string;
  /** Small label next to the logo, e.g. "Admin" */
  areaLabel?: string;
  /** Where the avatar in the top bar links to */
  accountHref?: string;
  /** Extra controls in the top bar, e.g. the streak badge */
  topbarExtra?: ReactNode;
  /** Paths whose pages manage their own width and padding */
  fullBleedPaths?: string[];
  children: ReactNode;
}

interface SwitchLink {
  href: string;
  label: string;
}

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return [item.href, ...(item.matches ?? [])].some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * Shared layout for the learner area and the staff area.
 * Sidebar on large screens, top bar with a slide-out menu on smaller ones.
 */
export function AppShell({ nav, homeHref, areaLabel, accountHref, topbarExtra, fullBleedPaths = [], children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const signingOut = useRef(false);

  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === pathname;

  // When the session ends, go to sign-in and come back here afterwards
  useEffect(() => {
    if (status === "unauthenticated" && !signingOut.current) {
      router.replace(`/signin?expired=1&callbackUrl=${encodeURIComponent(pathname)}`);
    }
  }, [status, pathname, router]);

  const handleSignOut = useCallback(() => {
    signingOut.current = true;
    signOut({ callbackUrl: "/signin" });
  }, []);

  // Staff who are also learners can move between the two areas
  const roles = rolesOf(session);
  const inStaffArea = pathname.startsWith("/admin");
  const switchLink: SwitchLink | null = inStaffArea
    ? roles.includes(ROLES.STUDENT)
      ? { href: "/dashboard", label: "Switch to learner view" }
      : null
    : isStaff(roles)
      ? { href: staffHomeFor(roles), label: "Switch to staff area" }
      : null;

  const name = session?.user?.name ?? null;
  const email = session?.user?.email ?? null;
  const fullBleed = fullBleedPaths.some((prefix) => pathname.startsWith(prefix));

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-overlay"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-16 shrink-0 items-center gap-2 px-5">
          <Logo href={homeHref} size={28} />
          {areaLabel && <Badge tone="primary">{areaLabel}</Badge>}
        </div>
        <div className="scroll-area min-h-0 flex-1">
          <SidebarNav nav={nav} pathname={pathname} />
        </div>
        <SidebarAccount name={name} email={email} switchLink={switchLink} onSignOut={handleSignOut} />
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-surface px-4 sm:px-6 lg:border-transparent lg:bg-background">
          <IconButton label="Open menu" icon={<Menu className="size-5" />} onClick={() => setMenuOpenOn(pathname)} className="-ml-2 lg:hidden" />
          <Logo href={homeHref} size={28} className="lg:hidden" />
          <div className="ml-auto flex items-center gap-2">
            {topbarExtra}
            <NotificationBell />
            <ThemeToggle />
            {accountHref && (
              <Link href={accountHref} aria-label="Your profile" title="Your profile" className="rounded-full">
                <Avatar name={name} email={email} size="sm" />
              </Link>
            )}
          </div>
        </header>

        <main id="main-content" className="flex min-h-0 flex-1 flex-col">
          {fullBleed ? children : <div className="page-width py-8 lg:pb-12 lg:pt-4">{children}</div>}
        </main>
      </div>

      <Dialog
        open={menuOpen}
        onClose={() => setMenuOpenOn(null)}
        placement="left"
        padded={false}
        title={
          <span className="flex items-center gap-2">
            <Logo href={homeHref} size={28} />
            {areaLabel && <Badge tone="primary">{areaLabel}</Badge>}
          </span>
        }
      >
        <div className="flex min-h-full flex-col">
          <SidebarNav nav={nav} pathname={pathname} />
          <div className="mt-auto">
            <SidebarAccount name={name} email={email} switchLink={switchLink} onSignOut={handleSignOut} />
          </div>
        </div>
      </Dialog>
    </div>
  );
}

function SidebarNav({ nav, pathname }: { nav: NavItem[]; pathname: string }) {
  return (
    <nav aria-label="Main" className="px-3 py-2">
      <ul className="flex flex-col gap-0.5">
        {nav.map((item) => {
          const active = isActive(pathname, item);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors lg:h-9",
                  active ? "bg-primary-soft font-medium text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="size-[18px]" strokeWidth={1.5} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function SidebarAccount({
  name,
  email,
  switchLink,
  onSignOut,
}: {
  name: string | null;
  email: string | null;
  switchLink: SwitchLink | null;
  onSignOut: () => void;
}) {
  return (
    <div className="border-t border-border p-3">
      <div className="flex items-center gap-3 px-2 py-2">
        <Avatar name={name} email={email} size="sm" />
        <div className="min-w-0 flex-1">
          {name && <p className="truncate text-sm font-medium text-foreground">{name}</p>}
          {email && <p className="truncate text-xs text-muted-foreground">{email}</p>}
        </div>
      </div>
      {switchLink && (
        <Link
          href={switchLink.href}
          className="mt-1 flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeftRight className="size-[18px]" />
          {switchLink.label}
        </Link>
      )}
      <button
        type="button"
        onClick={onSignOut}
        className="mt-1 flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-danger-soft hover:text-danger"
      >
        <LogOut className="size-[18px]" />
        Sign out
      </button>
    </div>
  );
}
