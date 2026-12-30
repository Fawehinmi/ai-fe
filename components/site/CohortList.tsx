import { ButtonLink } from "@/components/ui";
import { longDate, naira, type PublicCohort } from "@/lib/site-data";

const MODES: Record<string, string> = { online: "Online", hybrid: "Online and at the lab", physical: "At the lab" };

function fee(cohort: PublicCohort): string {
  if (!cohort.price) return "Free";
  if (cohort.instalmentCount > 1) return `${naira(cohort.price)}, in up to ${cohort.instalmentCount} parts`;
  return naira(cohort.price);
}

/** Cohorts taking applications. */
export function CohortList({ cohorts }: { cohorts: PublicCohort[] }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
      {cohorts.map((cohort) => (
        <li key={cohort._id} className="grid gap-3 px-5 py-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-center md:gap-6">
          <div className="min-w-0">
            <p className="font-medium text-foreground">{cohort.programme.title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {cohort.name} cohort, {MODES[cohort.mode] ?? cohort.mode}
            </p>
          </div>
          <div className="text-sm">
            <p className="text-foreground">Starts {longDate(cohort.startDate)}</p>
            {cohort.applicationDeadline && <p className="mt-0.5 text-muted-foreground">Apply by {longDate(cohort.applicationDeadline)}</p>}
          </div>
          <div className="text-sm tabular-nums">
            <p className="text-foreground">{fee(cohort)}</p>
            {cohort.placesLeft !== null && (
              <p className="mt-0.5 text-muted-foreground">
                {cohort.placesLeft === 0 ? "Full, join the waiting list" : `${cohort.placesLeft} place${cohort.placesLeft === 1 ? "" : "s"} left`}
              </p>
            )}
          </div>
          <ButtonLink href={`/programmes/${cohort.programme.slug}`} variant="secondary" aria-label={`Apply to ${cohort.programme.title}, ${cohort.name} cohort`}>
            Apply
          </ButtonLink>
        </li>
      ))}
    </ul>
  );
}
