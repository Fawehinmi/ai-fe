import { howItWorks } from "@/content/landing";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-b border-border bg-surface">
      <div className="page-width py-16 sm:py-20">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">How it works</h2>
        <p className="mt-3 max-w-xl text-muted-foreground">Three steps from sign-up to your first unlocked course.</p>

        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {howItWorks.map((step, index) => (
            <li
              key={step.title}
              className="relative md:not-last:after:absolute md:not-last:after:left-12 md:not-last:after:-right-6 md:not-last:after:top-4 md:not-last:after:h-0.5 md:not-last:after:rounded-full md:not-last:after:bg-border-strong"
            >
              <span className="grid size-8 place-items-center rounded-full border-2 border-primary text-sm font-semibold text-primary">{index + 1}</span>
              <h3 className="mt-5 text-base font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
