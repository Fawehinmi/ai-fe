import SectionReveal from "@/components/landing/SectionReveal";

const STEPS = [
  {
    number: "01",
    title: "Browse the library",
    description:
      "Explore courses across programming, design, data science, and more — each one reviewed and curated for clarity and depth.",
  },
  {
    number: "02",
    title: "Enroll and learn",
    description:
      "Work through bite-size lessons at your own pace. Stuck on a concept? Ask your AI tutor for a clear, instant explanation.",
  },
  {
    number: "03",
    title: "Earn your certificate",
    description:
      "Complete the course and pass the final assessment to receive a verified certificate you can share or add to your portfolio.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-slate-50">
      <div className="max-w-6xl mx-auto px-6">
        {/* Heading */}
        <SectionReveal>
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">How it works</h2>
            <p className="text-slate-500 max-w-lg mx-auto">
              From sign-up to certificate in three straightforward steps.
            </p>
          </div>
        </SectionReveal>

        {/* Steps grid */}
        <div className="grid md:grid-cols-3 gap-12">
          {STEPS.map((step, i) => (
            <SectionReveal key={step.number} delay={i * 100}>
              <div className="relative">
                {/* Large step number — decorative */}
                <span className="block text-8xl font-black text-slate-200 leading-none select-none -mb-4">
                  {step.number}
                </span>

                <div className="pl-2">
                  <h3 className="text-lg font-bold text-slate-900 mb-3">{step.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{step.description}</p>
                </div>

                {/* Connector line between steps (hidden on last) */}
                {i < STEPS.length - 1 && (
                  <span className="hidden md:block absolute top-8 left-full w-full h-px border-t border-dashed border-slate-300 -translate-x-6" />
                )}
              </div>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
