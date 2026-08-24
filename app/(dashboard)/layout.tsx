"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/landing/BrandLogo";
import { signOut } from "next-auth/react";
import { StreakProvider } from "@/components/StreakContext";
import StreakBadge from "@/components/StreakBadge";
import StreakModal from "@/components/StreakModal";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <StreakProvider>
      <div className="min-h-screen flex bg-slate-950 text-slate-100">
        {/* Sidebar */}
        <aside className="w-64 shrink-0 flex flex-col border-r border-slate-800/60 bg-slate-950/80 backdrop-blur-xl h-screen sticky top-0 overflow-hidden">
          {/* Brand */}
          <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800/60">
            <LogoMark size={36} />
            <div>
              <span className="text-sm font-bold tracking-tight text-white">
                AI-BBL
              </span>
              <p className="text-[10px] text-slate-500 leading-none mt-0.5">Learning Platform</p>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
            <NavLink href="/dashboard" icon={<DashboardIcon />} exact>
              My Dashboard
            </NavLink>
            <NavLink href="/courses" icon={<CoursesIcon />}>
              Browse Courses
            </NavLink>
            <NavLink href="/payments" icon={<PaymentsIcon />}>
              My Payments
            </NavLink>
            <NavLink href="/profile" icon={<ProfileIcon />}>
              My Profile
            </NavLink>
          </nav>

          <div className="p-3">
            <button
              onClick={() => signOut({ callbackUrl: '/signin' })}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group text-slate-400 hover:text-white hover:bg-red-500/10"
            >
              <span className="w-4 h-4 transition-colors text-slate-500 group-hover:text-red-400">
                <LogOutIcon />
              </span>
              <span className="group-hover:text-red-400 transition-colors">Sign Out</span>
            </button>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-slate-800/60">
            <p className="text-[11px] text-slate-600">&copy; 2026 AI-BBL LMS</p>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <header className="h-14 flex items-center justify-between px-8 border-b border-slate-800/60 bg-slate-950/60 backdrop-blur-xl shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-widest">Student Portal</span>
            </div>
            <div className="flex items-center gap-4">
              {/* Streak Badge */}
              <StreakBadge />

              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white text-[10px] font-bold cursor-pointer hover:opacity-80 transition-opacity">
                S
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-8">{children}</main>
        </div>

        {/* Daily Streak Celebration & Motivation Modal */}
        <StreakModal />
      </div>
    </StreakProvider>
  );
}

function NavLink({
  href,
  icon,
  children,
  exact = false,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  exact?: boolean;
}) {
  const pathname = usePathname();
  const isActive = exact ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
        isActive
          ? "bg-brand-600/15 text-white border border-brand-500/20"
          : "text-slate-400 hover:text-white hover:bg-slate-800/60"
      }`}
    >
      <span
        className={`w-4 h-4 transition-colors ${
          isActive ? "text-brand-400" : "text-slate-500 group-hover:text-brand-400"
        }`}
      >
        {icon}
      </span>
      {children}
      {isActive && (
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-400" />
      )}
    </Link>
  );
}

function DashboardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function CoursesIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </svg>
  );
}

function LogOutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
      <polyline points="16 17 21 12 16 7"></polyline>
      <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
  );
}

function PaymentsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
