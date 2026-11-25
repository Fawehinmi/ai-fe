import Link from "next/link";
import { longDate, naira, type PublicCohort } from "@/lib/site-data";
import { cn } from "@/lib/utils";

const MODES: Record<string, string> = { online: "Online", hybrid: "Online and at the lab", physical: "At the lab" };

function fee(cohort: PublicCohort): string {
  if (!cohort.price) return "Free";
  if (cohort.instalmentCount > 1) return `${naira(cohort.price)}, in up to ${cohort.instalmentCount} parts`;
  return naira(cohort.price);
}

/** Cohorts taking applications. "inverse" is for the dark band on the home page. */
export function CohortList({ cohorts, inverse = false }: { cohorts: PublicCohort[]; inverse?: boolean }) {
  const muted = inverse ? "text-background/70" : "text-muted-foreground";
  return (
    <ul className={cn("divide-y border-y", inverse ? "divide-background/15 border-background/15" : "divide-border border-border")}>
      {cohorts.map((cohort) => (
        <li key={cohort._id} className="grid gap-3 py-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center md:gap-6">
          <div className="min-w-0">
            <p className="font-semibold">{cohort.programme.title}</p>
            <p className={cn("text-sm", muted)}>
              {cohort.name} cohort, {MODES[cohort.mode] ?? cohort.mode}
            </p>
          </div>
          <div className="text-sm">
            <p>Starts {longDate(cohort.startDate)}</p>
            {cohort.applicationDeadline && <p className={inverse ? "text-[#E5A53D]" : "text-warning"}>Applications close {longDate(cohort.applicationDeadline)}</p>}
          </div>
          <div className="text-sm">
            <p className="font-medium">{fee(cohort)}</p>
            {cohort.placesLeft !== null && (
              <p className={inverse ? "text-[#3CC79B]" : "text-success"}>
                {cohort.placesLeft === 0 ? "Full, join the waiting list" : `${cohort.placesLeft} place${cohort.placesLeft === 1 ? "" : "s"} left`}
              </p>
            )}
          </div>
          <Link
            href={`/programmes/${cohort.programme.slug}`}
            className={cn(
              "inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold transition-colors",
              inverse ? "bg-background text-foreground hover:bg-background/90" : "bg-primary text-white hover:bg-primary/90"
            )}
          >
            Apply
          </Link>
        </li>
      ))}
    </ul>
  );
}
