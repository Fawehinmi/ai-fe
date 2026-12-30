"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge, Button, ButtonLink, Card, useErrorDialog } from "@/components/ui";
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
    <div className="space-y-4">
      {selfPaced.open && (
        <Card>
          <p className="text-sm font-medium text-muted-foreground">Learn on your own</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">{selfPaced.price > 0 ? formatMoney(selfPaced.price) : "Free"}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Every course in the programme, at your own pace, for {selfPaced.accessMonths} month{selfPaced.accessMonths === 1 ? "" : "s"}.
            {selfPaced.renewalPrice > 0 ? ` Renew afterwards for ${formatMoney(selfPaced.renewalPrice)}.` : ""}
          </p>
          {!staff && (
            <Button className="mt-4" fullWidth loading={starting} onClick={startOnMyOwn}>
              {session ? "Start self-paced" : "Sign in to start"}
            </Button>
          )}
        </Card>
      )}

      {cohorts.length > 0 && (
        <Card>
          <p className="text-sm font-medium text-muted-foreground">Learn with a cohort</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Start on a set date with classmates, live classes, weekly deadlines and feedback from instructors.
          </p>
          <ul className="mt-4 space-y-4">
            {cohorts.map((cohort) => {
              const full = cohort.placesLeft !== null && cohort.placesLeft <= 0;
              const parts = cohort.instalmentCount > 1 ? cohort.instalmentCount : 0;
              return (
                <li key={cohort._id} className="rounded-md border border-border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{cohort.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Starts {formatDate(cohort.startDate)}, {LEARNING_MODE_LABELS[cohort.mode as LearningMode] ?? cohort.mode}
                      </p>
                      {cohort.venue && cohort.mode !== "online" && <p className="text-sm text-muted-foreground">{cohort.venue}</p>}
                    </div>
                    {cohort.placesLeft !== null && (
                      <Badge tone={full ? "danger" : "neutral"}>{full ? "Full" : `${cohort.placesLeft} places left`}</Badge>
                    )}
                  </div>
                  <p className="mt-3 text-lg font-semibold text-foreground">{cohort.price > 0 ? formatMoney(cohort.price) : "Free"}</p>
                  {parts > 0 && cohort.price > 0 && (
                    <p className="text-sm text-muted-foreground">or {parts} payments of about {formatMoney(Math.ceil(cohort.price / parts))}</p>
                  )}
                  {cohort.applicationDeadline && (
                    <p className="mt-1 text-sm text-muted-foreground">Apply by {formatDate(cohort.applicationDeadline)}</p>
                  )}
                  {!staff && (
                    <ButtonLink
                      className="mt-3"
                      fullWidth
                      variant={selfPaced.open ? "secondary" : "primary"}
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
          <p className="mt-3 text-xs text-muted-foreground">
            Applying is free. You&apos;ll take a short placement test, and pay only after you&apos;re offered a place.
          </p>
        </Card>
      )}

      {staff && !nothingOpen && (
        <p className="text-sm text-muted-foreground">You&apos;re signed in as staff, so you can&apos;t enroll or apply.</p>
      )}

      {nothingOpen && (
        <Card>
          <p className="font-medium text-foreground">Not open for enrollment right now</p>
          <p className="mt-1 text-sm text-muted-foreground">
            New cohorts are announced here. You can still take the programme&apos;s courses one at a time.
          </p>
        </Card>
      )}
    </div>
  );
}
