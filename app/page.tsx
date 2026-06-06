import Link from "next/link";
import { BookOpenIcon } from "@/components/AuthIcons";

export default function Home() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 relative overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
      {/* Grid background matching authentication pages */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />

      {/* Decorative ambient glowing mesh blobs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-blue-500/10 dark:bg-blue-500/15 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-indigo-500/10 dark:bg-indigo-500/10 blur-3xl pointer-events-none" />

      <main className="max-w-2xl w-full text-center space-y-8 relative z-10 px-4 animate-slide-up">
        {/* Brand Logo and Header */}
        <div className="flex items-center gap-3 justify-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-[0_4px_16px_rgba(37,99,235,0.35)]">
            <BookOpenIcon className="w-6.5 h-6.5 text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
            Aura<span className="text-brand-500">Learn</span>
          </span>
        </div>

        {/* Headline */}
        <div className="space-y-4">
          <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 border border-brand-500/20 dark:border-brand-500/10 tracking-wide inline-block">
            Next-Gen E-Learning Platform
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] text-slate-900 dark:text-white">
            Master skills through <br />
            <span className="bg-gradient-to-r from-brand-500 via-blue-600 to-indigo-500 bg-clip-text text-transparent">
              interactive intelligence
            </span>
          </h1>
          <p className="max-w-md mx-auto text-base sm:text-lg text-slate-500 dark:text-slate-400 leading-relaxed">
            Gamified learning tracks, intelligent AI tutors, and custom-tailored study paths designed for the digital native.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
          <Link
            href="/signin"
            className="w-full sm:w-44 py-3.5 px-6 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm transition-all duration-300 shadow-[0_4px_20px_rgba(37,99,235,0.25)] dark:shadow-[0_4px_20px_rgba(59,130,246,0.15)] hover:scale-[1.02] active:scale-[0.99] text-center"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="w-full sm:w-44 py-3.5 px-6 rounded-2xl glass-panel hover:bg-slate-100/50 dark:hover:bg-slate-800/40 border border-slate-200 dark:border-slate-800/60 font-semibold text-sm transition-all duration-300 hover:scale-[1.02] active:scale-[0.99] text-center"
          >
            Create Account
          </Link>
        </div>

        {/* Subtle decorative footnote */}
        <p className="text-xs text-slate-400 dark:text-slate-500 pt-8">
          Designed with premium glassmorphism, responsive light/dark templates, and secure OTP animations.
        </p>
      </main>
    </div>
  );
}

