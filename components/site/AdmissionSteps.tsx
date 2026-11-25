const STEPS = [
  { title: "Apply", short: "Free, about ten minutes.", long: "Choose a cohort and tell us a little about yourself. Applying is free." },
  {
    title: "Placement test",
    short: "Find your starting level.",
    long: "A few questions on each skill. You start at the level that fits you. You can skip it and start at the beginning.",
  },
  { title: "Offer", short: "Held for 14 days.", long: "If there is a place for you, we send an offer with your starting level and fees. The place is held for 14 days." },
  {
    title: "Pay the first part",
    short: "Card, transfer or USSD.",
    long: "Paying the first part, or the full fee, confirms your place. Later parts have their own due dates and we remind you before each one.",
  },
  { title: "Start learning", short: "With your cohort.", long: "You get your student ID, your schedule and the first week of lessons, and meet your cohort at the first live class." },
];

/** The admission process. Numbered because it really is a sequence. */
export function AdmissionSteps({ detailed = false }: { detailed?: boolean }) {
  return (
    <ol className={detailed ? "space-y-8" : "grid gap-6 sm:grid-cols-2 lg:grid-cols-5"}>
      {STEPS.map((step, index) => (
        <li key={step.title} className={detailed ? "grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4" : ""}>
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-full border-2 border-primary text-sm font-semibold tabular-nums text-primary"
          >
            {index + 1}
          </span>
          <div className={detailed ? "" : "mt-3"}>
            <p className="font-semibold text-foreground">
              <span className="sr-only">Step {index + 1}: </span>
              {step.title}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{detailed ? step.long : step.short}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
