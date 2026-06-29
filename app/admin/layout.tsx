import Link from "next/link";
import { BookOpenIcon } from "@/components/AuthIcons";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 flex flex-col border-r border-slate-800/60 bg-slate-950/80 backdrop-blur-xl">
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800/60">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-[0_0_16px_rgba(37,99,235,0.4)]">
            <BookOpenIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-sm font-bold tracking-tight text-white">
              AIWIZ<span className="text-brand-400"> Admin</span>
            </span>
            <p className="text-[10px] text-slate-500 leading-none mt-0.5">LMS Control Panel</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <NavSection label="Curriculum">
            <NavLink href="/admin/levels" icon={<LevelsIcon />}>
              Learner Levels
            </NavLink>
          </NavSection>
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800/60">
          <p className="text-[11px] text-slate-600">© 2026 AIWIZ LMS</p>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-14 flex items-center justify-between px-8 border-b border-slate-800/60 bg-slate-950/60 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-widest">Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white text-[10px] font-bold">
              A
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-8">{children}</main>
      </div>
    </div>
  );
}

function NavSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
        {label}
      </p>
      {children}
    </div>
  );
}

function NavLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all duration-150 group"
    >
      <span className="w-4 h-4 text-slate-500 group-hover:text-brand-400 transition-colors">
        {icon}
      </span>
      {children}
    </Link>
  );
}

function LevelsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}
