import SectionReveal from "@/components/landing/SectionReveal";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  initials: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "The AI tutor feature is genuinely impressive. I used to get stuck for hours on programming concepts — now I get clear, contextual explanations straight away. My assignment grades have improved noticeably.",
    name: "Sarah K.",
    role: "Computer Science, Year 2",
    initials: "SK",
  },
  {
    quote:
      "I like that lessons are short and focused. I can fit in 20 minutes during lunch and actually make meaningful progress. I finished the React course in six weeks while working part-time.",
    name: "Marcus O.",
    role: "Self-taught Developer",
    initials: "MO",
  },
  {
    quote:
      "Other platforms felt like video dumps. AI-BBI actually feels structured — the progress dashboard keeps me accountable and the certificate I earned is already on my CV.",
    name: "Priya M.",
    role: "Data Analytics Bootcamp",
    initials: "PM",
  },
];

/* Quote icon */
function QuoteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-brand-100">
      <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
      <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
    </svg>
  );
}

/* Star rating */
function Stars() {
  return (
    <div className="flex gap-0.5" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-amber-400">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 0 0 .95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 0 0-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 0 0-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 0 0-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 0 0 .951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        {/* Heading */}
        <SectionReveal>
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">What students say</h2>
            <p className="text-slate-500 max-w-md mx-auto">
              Real feedback from students who&apos;ve completed courses on AI-BBI.
            </p>
          </div>
        </SectionReveal>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <SectionReveal key={t.name} delay={i * 90}>
              <article className="border border-slate-200 rounded-2xl p-7 flex flex-col gap-5 h-full">
                {/* Quote mark */}
                <QuoteIcon />

                {/* Stars */}
                <Stars />

                {/* Quote text */}
                <blockquote className="text-sm text-slate-600 leading-relaxed flex-1">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>

                {/* Author */}
                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </article>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
