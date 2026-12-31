"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button, ButtonLink, Card, useErrorDialog } from "@/components/ui";
import { LEARNING_MODE_LABELS, type LearningMode } from "@/lib/api/cohorts";
import { goToCheckout, startSelfPaced } from "@/lib/api/programme-enrollments";
import { isStaff, rolesOf } from "@/lib/roles";
import type { ProgrammeIntakes } from "@/lib/public-types";
import { formatDate, formatMoney } from "@/lib/utils";

interface JoinProgrammePanelProps {
  programme: { _id: string; slug: string; title: string };
  intakes: ProgrammeIntakes | null;
}

export function JoinProgrammePanel({ programme, intakes }: JoinProgrammePanelProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const staff = isStaff(rolesOf(session));
  const showError = useErrorDialog();
  const [starting, setStarting] = useState(false);

  const here = `/programmes/${programme.slug}`;
  const signInHref = `/signin?callbackUrl=${encodeURIComponent(here)}`;

  async function startOnMyOwn() {
    if (!session) {
      router.push(signInHref);
      return;
    }
    setStarting(true);
    try {
      const result = await startSelfPaced(programme._id);
      if (!goToCheckout(result)) {
        toast.success("You're enrolled");
        router.push("/my-programmes");
      }
    } catch (error) {
      setStarting(false);
      showError({ title: "You weren't enrolled", error });
    }
  }

  if (!intakes) {
    return (
      <Card>
        <p className="text-sm text-muted-foreground">Prices and dates couldn&apos;t be loaded. Refresh the page in a moment.</p>
      </Card>
    );
  }

  const { selfPaced, cohorts } = intakes;
  const nothingOpen = !selfPaced.open && cohorts.length === 0;

  return (
    <div className="divide-y divide-border rounded-xl border border-border bg-surface">
      {selfPaced.open && (
        <section aria-labelledby="self-paced" className="p-6">
          <h2 id="self-paced" className="font-medium text-foreground">
            Learn on your own
          </h2>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-foreground">{selfPaced.price > 0 ? formatMoney(selfPaced.price) : "Free"}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Every course in the programme, at your own pace, for {selfPaced.accessMonths} month{selfPaced.accessMonths === 1 ? "" : "s"}.
            {selfPaced.renewalPrice > 0 ? ` Renew afterwards for ${formatMoney(selfPaced.renewalPrice)}.` : ""}
          </p>
          {!staff && (
            <Button className="mt-5" size="lg" fullWidth loading={starting} onClick={startOnMyOwn}>
              {session ? "Start self-paced" : "Sign in to start"}
            </Button>
          )}
        </section>
      )}

      {cohorts.length > 0 && (
        <section aria-labelledby="with-cohort" className="p-6">
          <h2 id="with-cohort" className="font-medium text-foreground">
            Learn with a cohort
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Start on a set date with classmates, live classes, weekly deadlines and feedback from instructors.</p>
          <ul className="mt-2 divide-y divide-border">
            {cohorts.map((cohort) => {
              const full = cohort.placesLeft !== null && cohort.placesLeft <= 0;
              const parts = cohort.instalmentCount > 1 ? cohort.instalmentCount : 0;
              return (
                <li key={cohort._id} className="py-5 last:pb-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-medium text-foreground">{cohort.name}</h3>
                    <p className="font-medium tabular-nums text-foreground">{cohort.price > 0 ? formatMoney(cohort.price) : "Free"}</p>
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {parts > 0 && cohort.price > 0 && (
                      <p>
                        Or {parts} payments of about {formatMoney(Math.ceil(cohort.price / parts))}
                      </p>
                    )}
                    <p>
                      Starts {formatDate(cohort.startDate)}, {LEARNING_MODE_LABELS[cohort.mode as LearningMode] ?? cohort.mode}
                    </p>
                    {cohort.venue && cohort.mode !== "online" && <p>{cohort.venue}</p>}
                    {cohort.applicationDeadline && <p>Apply by {formatDate(cohort.applicationDeadline)}</p>}
                    {cohort.placesLeft !== null && <p className="text-foreground">{full ? "Full" : `${cohort.placesLeft} place${cohort.placesLeft === 1 ? "" : "s"} left`}</p>}
                  </div>
                  {!staff && (
                    <ButtonLink
                      className="mt-4"
                      fullWidth
                      variant={selfPaced.open ? "outline" : "primary"}
                      aria-label={`${full ? "Apply for the waiting list" : "Apply"}, ${cohort.name}`}
                      href={
                        session
                          ? `/apply/${cohort._id}?programme=${encodeURIComponent(programme.slug)}`
                          : `/signin?callbackUrl=${encodeURIComponent(`/apply/${cohort._id}?programme=${programme.slug}`)}`
                      }
                    >
                      {full ? "Apply for the waiting list" : "Apply"}
                    </ButtonLink>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">Applying is free. You&apos;ll take a short placement test, and pay only after you&apos;re offered a place.</p>
        </section>
      )}

      {staff && !nothingOpen && (
        <p className="p-6 text-sm text-muted-foreground">You&apos;re signed in as staff, so you can&apos;t enroll or apply.</p>
      )}

      {nothingOpen && (
        <div className="p-6">
          <p className="font-medium text-foreground">Not open for enrollment right now</p>
          <p className="mt-1 text-sm text-muted-foreground">New cohorts are announced here. You can still take the programme&apos;s courses one at a time.</p>
        </div>
      )}
    </div>
  );
}
