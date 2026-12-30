"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  ErrorState,
  List,
  PageHeader,
  PageLoader,
  Progress,
  useErrorDialog,
  type BadgeTone,
} from "@/components/ui";
import { GraduationCap } from "@/components/ui/icons-extra";
import {
  APPLICATION_STATUS_LABELS,
  applicationCohort,
  applicationProgramme,
  getMyApplications,
  type Application,
  type ApplicationStatus,
} from "@/lib/api/applications";
import {
  ENROLLMENT_STATUS_LABELS,
  enrolledCohort,
  enrolledProgramme,
  getMyProgrammes,
  goToCheckout,
  nextUnpaid,
  payNextInstalment,
  renewAccess,
  type CheckoutResult,
  type MyProgrammeEnrollment,
  type ProgrammeEnrollmentStatus,
} from "@/lib/api/programme-enrollments";
import { formatDate, formatMoney } from "@/lib/utils";

const ENROLLMENT_TONES: Record<ProgrammeEnrollmentStatus, BadgeTone> = {
  awaiting_payment: "neutral",
  active: "success",
  payment_overdue: "danger",
  expired: "danger",
  completed: "primary",
  withdrawn: "neutral",
  upgraded: "neutral",
};

const APPLICATION_TONES: Record<ApplicationStatus, BadgeTone> = {
  placement: "primary",
  under_review: "neutral",
  admitted: "success",
  enrolled: "success",
  waitlisted: "neutral",
  rejected: "danger",
  withdrawn: "neutral",
  offer_expired: "danger",
};

const RENEWAL_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export default function MyProgrammesPage() {
  const showError = useErrorDialog();
  const [programmes, setProgrammes] = useState<MyProgrammeEnrollment[] | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [programmeList, applicationList] = await Promise.all([getMyProgrammes(), getMyApplications()]);
      setProgrammes(programmeList);
      setApplications(applicationList);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function checkout(id: string, action: () => Promise<CheckoutResult>) {
    setBusyId(id);
    try {
      const result = await action();
      if (!goToCheckout(result)) {
        toast.success("Done");
        setBusyId(null);
        await load();
      }
    } catch (error) {
      setBusyId(null);
      showError({ title: "The payment page didn't open", error });
    }
  }

  const header = (
    <PageHeader
      title="Your programmes"
      description="Programmes you're studying and your applications to cohorts."
      actions={
        <ButtonLink href="/programmes" variant="secondary">
          Browse programmes
        </ButtonLink>
      }
    />
  );

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState title="Your programmes didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!programmes) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  const openApplications = applications.filter((application) => application.status !== "enrolled");

  return (
    <>
      {header}

      {programmes.length === 0 && openApplications.length === 0 ? (
        <Card>
          <EmptyState
            icon={<GraduationCap className="size-5" />}
            title="You haven't joined a programme yet"
            description="Programmes take you through several courses in order. Learn on your own, or apply to join a cohort and learn with others."
            action={<ButtonLink href="/programmes">Browse programmes</ButtonLink>}
          />
        </Card>
      ) : (
        <div className="space-y-8">
          {programmes.length > 0 && (
            <section aria-label="Programmes" className="space-y-4">
              {programmes.map((enrollment) => {
                const programme = enrolledProgramme(enrollment);
                const cohort = enrolledCohort(enrollment);
                const next = nextUnpaid(enrollment.instalments);
                const expiresAt = enrollment.accessExpiresAt ? new Date(enrollment.accessExpiresAt) : null;
                const canRenew =
                  (programme?.renewalPrice ?? 0) > 0 &&
                  (enrollment.status === "expired" ||
                    (enrollment.status === "active" && expiresAt !== null && expiresAt.getTime() - Date.now() < RENEWAL_WINDOW_MS));
                const paidShare = enrollment.totalPrice > 0 ? (enrollment.amountPaid / enrollment.totalPrice) * 100 : 100;

                return (
                  <Card key={enrollment._id}>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <h2 className="text-lg font-semibold text-foreground">{programme?.title ?? "Programme"}</h2>
                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                          <Badge tone={ENROLLMENT_TONES[enrollment.status] ?? "neutral"} dot>
                            {ENROLLMENT_STATUS_LABELS[enrollment.status] ?? enrollment.status}
                          </Badge>
                          {enrollment.track === "cohort" ? `${cohort?.name ?? "Cohort"} cohort` : "Self-paced"}
                        </div>
                        <p className="mt-3 text-sm text-muted-foreground">
                          {enrollment.track === "cohort" && cohort
                            ? `Starts ${formatDate(cohort.startDate)}${cohort.endDate ? `, ends ${formatDate(cohort.endDate)}` : ""}.`
                            : null}{" "}
                          {expiresAt ? `Access until ${formatDate(enrollment.accessExpiresAt!)}.` : null}
                        </p>
                      </div>
                      {programme && (
                        <ButtonLink href={`/programmes/${programme.slug}`} variant="secondary" size="sm">
                          Open programme
                        </ButtonLink>
                      )}
                    </div>

                    {enrollment.totalPrice > 0 && (
                      <div className="mt-5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm tabular-nums">
                          <span className="text-muted-foreground">
                            Paid {formatMoney(enrollment.amountPaid)} of {formatMoney(enrollment.totalPrice)}
                          </span>
                          {next && (
                            <span className="text-muted-foreground">
                              Next: {formatMoney(next.amount)} due {formatDate(next.dueDate)}
                            </span>
                          )}
                        </div>
                        <Progress value={paidShare} label="Fees paid" />
                      </div>
                    )}

                    {enrollment.status === "payment_overdue" && (
                      <p className="mt-4 text-sm text-danger">
                        A payment is more than 14 days late, so your programme courses are paused. Pay now to continue.
                      </p>
                    )}

                    {(next || canRenew) && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {next && enrollment.status !== "awaiting_payment" && (
                          <Button
                            size="sm"
                            loading={busyId === enrollment._id}
                            onClick={() => checkout(enrollment._id, () => payNextInstalment(enrollment._id))}
                          >
                            Pay {formatMoney(next.amount)} now
                          </Button>
                        )}
                        {next && enrollment.status === "awaiting_payment" && enrollment.track === "self_paced" && (
                          <Button
                            size="sm"
                            loading={busyId === enrollment._id}
                            onClick={() => checkout(enrollment._id, () => payNextInstalment(enrollment._id))}
                          >
                            Finish paying to start
                          </Button>
                        )}
                        {canRenew && (
                          <Button
                            size="sm"
                            variant="secondary"
                            loading={busyId === `renew-${enrollment._id}`}
                            onClick={() => checkout(`renew-${enrollment._id}`, () => renewAccess(enrollment._id))}
                          >
                            Renew access for {formatMoney(programme?.renewalPrice ?? 0)}
                          </Button>
                        )}
                      </div>
                    )}
                  </Card>
                );
              })}
            </section>
          )}

          {openApplications.length > 0 && (
            <section aria-label="Applications" className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">Applications</h2>
              <List>
                  {openApplications.map((application) => {
                    const programme = applicationProgramme(application);
                    const cohort = applicationCohort(application);
                    return (
                      <li key={application._id}>
                        <Link
                          href={`/applications/${application._id}`}
                          className="flex flex-col gap-2 px-4 py-3 transition-colors hover:bg-muted focus-visible:-outline-offset-2 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <span className="min-w-0">
                            <span className="block font-medium text-foreground">{programme?.title ?? "Programme"}</span>
                            <span className="block text-sm text-muted-foreground">
                              {cohort ? `${cohort.name} cohort, starts ${formatDate(cohort.startDate)}` : "Cohort"}
                            </span>
                          </span>
                          <Badge tone={APPLICATION_TONES[application.status] ?? "neutral"} dot>
                            {APPLICATION_STATUS_LABELS[application.status] ?? application.status}
                          </Badge>
                        </Link>
                      </li>
                    );
                  })}
              </List>
            </section>
          )}
        </div>
      )}
    </>
  );
}
