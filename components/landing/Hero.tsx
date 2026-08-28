import Link from "next/link";

const STATS = [
  { value: "12,000+", label: "Students enrolled" },
  { value: "200+", label: "Courses available" },
  { value: "4.9 / 5", label: "Average rating" },
];

/* ─── Tiny SVG helpers ─────────────────────────────────── */

function CheckIcon({ className = "w-3 h-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

/* ─── Product mockup cards ─────────────────────────────── */

function CourseProgressCard() {
  const lessons = [
    { label: "Variables & Data Types", done: true },
    { label: "Control Flow", done: true },
    { label: "Functions & Modules", done: false },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 w-72" style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.07)" }}>
      {/* Course header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 select-none">
          Py
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900 truncate">Python for Beginners</p>
          <p className="text-[10px] text-slate-400 mt-0.5">24 lessons · 12 hrs</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-[11px] mb-1.5">
          <span className="text-slate-400">Progress</span>
          <span className="font-semibold text-brand-600">65%</span>
        </div>
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full bg-brand-600" style={{ width: "65%" }} />
        </div>
      </div>

      {/* Lesson checklist */}
      <div className="space-y-2.5">
        {lessons.map((item) => (
          <div key={item.label} className="flex items-center gap-2.5">
            <div
              className={`w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center ${
                item.done ? "bg-brand-600 text-white" : "border-2 border-slate-200"
              }`}
            >
              {item.done && <CheckIcon className="w-2.5 h-2.5" />}
            </div>
            <span
              className={`text-[11px] leading-snug ${
                item.done ? "text-slate-400 line-through" : "text-slate-700 font-medium"
              }`}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Continue CTA */}
      <div className="mt-4 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Up next</span>
          <span className="font-semibold text-brand-600">Functions &rarr;</span>
        </div>
      </div>
    </div>
  );
}

function AiTutorCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 w-60" style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.07)" }}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-slate-100">
        <div className="w-5 h-5 rounded-md bg-brand-600 flex-shrink-0" />
        <span className="text-[11px] font-bold text-slate-700">AI Tutor</span>
        <span className="ml-auto flex items-center gap-1 text-[9px] font-semibold text-emerald-600">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
          Online
        </span>
      </div>

      <div className="space-y-2">
        {/* User bubble */}
        <div className="flex justify-end">
          <div className="bg-slate-100 text-slate-700 text-[10px] rounded-2xl rounded-tr-md px-3 py-2 max-w-[85%] leading-relaxed">
            What is a list comprehension?
          </div>
        </div>

        {/* AI bubble */}
        <div className="flex gap-1.5 items-start">
          <div className="w-4 h-4 rounded-md bg-brand-600 flex-shrink-0 mt-0.5" />
          <div className="bg-brand-50 border border-brand-100 text-slate-700 text-[10px] rounded-2xl rounded-tl-md px-3 py-2 leading-relaxed">
            A concise way to build a list:{" "}
            <code className="font-mono text-[9px] text-brand-700 bg-brand-100 px-1 py-0.5 rounded">
              [x*2 for x in lst]
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}

function LessonBadge() {
  return (
    <div
      className="bg-white border border-slate-200 rounded-full px-3 py-1.5 flex items-center gap-2 w-fit"
      style={{ boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}
    >
      <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 flex-shrink-0">
        <CheckIcon className="w-2.5 h-2.5" />
      </div>
      <span className="text-[11px] font-semibold text-slate-700 whitespace-nowrap">Lesson complete</span>
    </div>
  );
}

function ActiveBadge() {
  return (
    <div
      className="bg-white border border-slate-200 rounded-full px-3 py-1.5 flex items-center gap-2 w-fit"
      style={{ boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}
    >
      <div className="flex -space-x-1.5 flex-shrink-0">
        {(["#2563eb", "#6366f1", "#10b981"] as const).map((color, i) => (
          <div
            key={i}
            className="w-4 h-4 rounded-full border-2 border-white"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
      <span className="text-[11px] font-semibold text-slate-700 whitespace-nowrap">2.4k learning now</span>
    </div>
  );
}

/* ─── Main Hero ────────────────────────────────────────── */

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-white">
      {/* Subtle dot-grid texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, #cbd5e1 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          opacity: 0.55,
        }}
      />

      {/* Fade out dots toward the bottom so it blends into the next section */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none"
        style={{
          background: "linear-gradient(to bottom, transparent, #ffffff)",
        }}
      />

      {/* Thin top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-brand-600 opacity-60" />

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-8 items-center" style={{ minHeight: "calc(100vh - 64px)" }}>

          {/* ── Text column ── */}
          <div className="py-24 lg:py-0">
            <span className="inline-block px-3.5 py-1 mb-6 text-xs font-semibold tracking-wide text-brand-600 bg-brand-50 border border-brand-200 rounded-full">
              AI-Powered Learning Platform
            </span>

            <h1 className="text-5xl sm:text-6xl font-bold text-slate-900 tracking-tight leading-[1.1] mb-5">
              Learn smarter,
              <br />
              <span className="text-brand-600">not harder.</span>
            </h1>

            <p className="text-lg text-slate-500 max-w-md mb-10 leading-relaxed">
              AI-BBI combines structured courses with an AI tutor that&apos;s always
              available — so you can make real progress at your own pace.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mb-14">
              <Link
                id="hero-get-started"
                href="/signup"
                className="px-7 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl transition-colors duration-150 text-sm text-center"
              >
                Get Started Free
              </Link>
              <Link
                id="hero-sign-in"
                href="/signin"
                className="px-7 py-3.5 border border-slate-300 hover:border-slate-400 text-slate-700 font-semibold rounded-xl transition-colors duration-150 text-sm text-center"
              >
                Sign In
              </Link>
            </div>

            {/* Stats */}
            <div className="pt-8 border-t border-slate-200 grid grid-cols-3 gap-6 max-w-sm">
              {STATS.map(({ value, label }) => (
                <div key={label}>
                  <p className="text-2xl font-bold text-slate-900 tabular-nums">{value}</p>
                  <p className="text-xs text-slate-500 mt-1 leading-snug">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Mockup column ── */}
          <div className="hidden lg:block relative" style={{ height: 560 }}>
            {/* Floating lesson-complete badge — top-left */}
            <div
              className="absolute z-20"
              style={{ top: 48, left: 12 }}
            >
              <LessonBadge />
            </div>

            {/* Course progress card — top-right, slight tilt */}
            <div
              className="absolute z-10"
              style={{
                top: 80,
                right: 0,
                transform: "rotate(1.5deg)",
              }}
            >
              <CourseProgressCard />
            </div>

            {/* AI Tutor chat card — bottom-left, counter-tilt */}
            <div
              className="absolute z-20"
              style={{
                bottom: 80,
                left: 16,
                transform: "rotate(-1.5deg)",
              }}
            >
              <AiTutorCard />
            </div>

            {/* Active students badge — bottom-right */}
            <div
              className="absolute z-20"
              style={{ bottom: 48, right: 4 }}
            >
              <ActiveBadge />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
