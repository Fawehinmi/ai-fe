import SectionReveal from "@/components/landing/SectionReveal";

/* ─── SVG icons (clean stroked, no emoji) ─────────────────────────── */
function AiTutorIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <path d="M8 10h.01M12 10h.01M16 10h.01" />
    </svg>
  );
}

function ProgressIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

function LiveQAIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function LessonsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  );
}

function CertificateIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  );
}

function MobileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
      <line x1="12" y1="18" x2="12.01" y2="18" />
    </svg>
  );
}

/* ─── Feature data ────────────────────────────────────────────────── */
const FEATURES = [
  {
    Icon: AiTutorIcon,
    title: "AI Tutor",
    description:
      "Ask questions in plain language and get step-by-step explanations. Your tutor remembers context within a session.",
  },
  {
    Icon: ProgressIcon,
    title: "Progress Tracking",
    description:
      "Visual dashboards show your learning streak, completed modules, and the topics that need more attention.",
  },
  {
    Icon: LiveQAIcon,
    title: "Live Q&A Sessions",
    description:
      "Join scheduled sessions with instructors and peers to discuss concepts and work through problems together.",
  },
  {
    Icon: LessonsIcon,
    title: "Bite-size Lessons",
    description:
      "Every course is split into focused 5–10 minute modules — enough to make real progress even on a busy day.",
  },
  {
    Icon: CertificateIcon,
    title: "Verified Certificates",
    description:
      "Complete a course and pass the assessment to earn a shareable certificate — linkable to LinkedIn or your portfolio.",
  },
  {
    Icon: MobileIcon,
    title: "Learn Anywhere",
    description:
      "The platform is fully responsive. Pick up exactly where you left off from your phone, tablet, or laptop.",
  },
];

/* ─── Component ───────────────────────────────────────────────────── */
export default function Features() {
  return (
    <section id="features" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        {/* Heading */}
        <SectionReveal>
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Everything you need to learn well
            </h2>
            <p className="text-slate-500 max-w-lg mx-auto">
              Built for students who want real understanding — not just course completions.
            </p>
          </div>
        </SectionReveal>

        {/* 2 × 3 Feature grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ Icon, title, description }, i) => (
            <SectionReveal key={title} delay={i * 75}>
              <article className="group border border-slate-200 rounded-2xl p-6 hover:border-brand-300 transition-colors duration-200 h-full">
                {/* Icon chip */}
                <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center mb-5 text-brand-600 group-hover:bg-brand-100 transition-colors duration-200">
                  <Icon />
                </div>

                <h3 className="text-base font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
              </article>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
