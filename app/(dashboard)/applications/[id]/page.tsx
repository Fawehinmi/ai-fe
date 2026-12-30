"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Alert,
  BackLink,
  Badge,
  Button,
  ButtonLink,
  Card,
  CardHeader,
  Panel,
  ErrorState,
  PageHeader,
  PageLoader,
  useErrorDialog,
} from "@/components/ui";
import {
  APPLICATION_STATUS_LABELS,
  applicationCohort,
  applicationProgramme,
  EXPERIENCE_LABELS,
  getApplication,
  skipPlacementTest,
  withdrawApplication,
  type Application,
} from "@/lib/api/applications";
import { goToCheckout, nextUnpaid, payNextInstalment } from "@/lib/api/programme-enrollments";
import { cn, formatDate, formatMoney } from "@/lib/utils";

const STEPS = ["Applied", "Placement test", "Review", "Offer", "Enrolled"];

function stepIndex(status: Application["status"]): number {
  switch (status) {
    case "placement":
      return 1;
    case "under_review":
    case "waitlisted":
      return 2;
    case "admitted":
    case "offer_expired":
      return 3;
    case "enrolled":
      return 4;
    default:
      return 2;
  }
}

export default function ApplicationPage() {
  const { id } = useParams<{ id: string }>();
  const showError = useErrorDialog();
  const [application, setApplication] = useState<Application | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<"pay" | "skip" | "withdraw" | null>(null);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  const load = useCallback(async () => {
    try {
      setApplication(await getApplication(id));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const back = <BackLink href="/my-programmes">Your programmes</BackLink>;

  if (failed) {
    return (
      <>
        {back}
        <Card>
          <ErrorState title="This application didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!application) {
    return (
      <>
        {back}
        <PageLoader />
      </>
    );
  }

  const programme = applicationProgramme(application);
  const cohort = applicationCohort(application);
  const enrollment = application.enrollment ?? null;
  const next = enrollment ? nextUnpaid(enrollment.instalments) : null;
  const current = stepIndex(application.status);
  const ended = ["rejected", "withdrawn", "offer_expired"].includes(application.status);
  const canWithdraw = ["placement", "under_review", "waitlisted", "admitted"].includes(application.status);

  async function accept() {
    if (!enrollment) return;
    setBusy("pay");
    try {
      const result = await payNextInstalment(enrollment._id);
      if (!goToCheckout(result)) {
        setBusy(null);
        await load();
      }
    } catch (error) {
      setBusy(null);
      showError({ title: "The payment page didn't open", error });
    }
  }

  async function skipTest() {
    setBusy("skip");
    try {
      setApplication(await skipPlacementTest(application!._id));
      toast.success("You'll start at the beginning");
    } catch (error) {
      showError({ title: "That didn't work", error });
    } finally {
      setBusy(null);
    }
  }

  async function withdraw() {
    setBusy("withdraw");
    try {
      setApplication(await withdrawApplication(application!._id));
      setConfirmWithdraw(false);
      toast.success("Application withdrawn");
    } catch (error) {
      showError({ title: "Your application wasn't withdrawn", error });
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      {back}
      <PageHeader
        title={programme?.title ?? "Your application"}
        description={cohort ? `${cohort.name} cohort, starting ${formatDate(cohort.startDate)}` : undefined}
      />

      <div className="-mt-4 mb-8 flex flex-wrap items-center gap-x-4 gap-y-1">
        <Badge tone={ended ? "danger" : application.status === "enrolled" || application.status === "admitted" ? "success" : "primary"} dot>
          {APPLICATION_STATUS_LABELS[application.status] ?? application.status}
        </Badge>
        <span className="text-sm text-muted-foreground">Applied {formatDate(application.submittedAt)}</span>
      </div>

      {!ended && (
        <ol className="mb-8 grid grid-cols-5 gap-2" aria-label="Application progress">
          {STEPS.map((step, index) => (
            <li key={step} className="flex flex-col gap-2">
              <span className={cn("h-1 rounded-full", index <= current ? "bg-primary" : "bg-muted")} />
              <span className={cn("text-xs", index === current ? "font-medium text-foreground" : "text-muted-foreground")}>{step}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="space-y-6">
        {application.status === "placement" && (
          <Panel aria-label="Where your application is">
            <h2 className="text-xl font-semibold">Next: the placement test</h2>
            <p className="mt-2 max-w-2xl text-panel-muted">
              A few questions on the skills taught in each level of the programme. It takes about 15 minutes. Skip anything you
              haven&apos;t learned yet; there&apos;s no penalty. Your results decide where you start.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink variant="panel" size="lg" href={`/applications/${application._id}/placement`}>Take the placement test</ButtonLink>
              <Button size="lg" variant="panel-outline" loading={busy === "skip"} onClick={skipTest}>
                Skip it and start at the beginning
              </Button>
            </div>
          </Panel>
        )}

        {application.status === "under_review" && (
          <Panel aria-label="Where your application is">
            <h2 className="text-xl font-semibold">We&apos;re reviewing your application</h2>
            <p className="mt-2 max-w-2xl text-panel-muted">We&apos;ll email you with a decision. You don&apos;t need to do anything now.</p>
            {application.recommendedLevelName && (
              <p className="mt-3 text-panel-foreground">
                Based on your placement test, we suggest you start at <span className="font-medium">{application.recommendedLevelName}</span>.
              </p>
            )}
          </Panel>
        )}

        {application.status === "waitlisted" && (
          <Panel aria-label="Where your application is">
            <h2 className="text-xl font-semibold">You&apos;re on the waiting list</h2>
            <p className="mt-2 max-w-2xl text-panel-muted">If a place opens up in this cohort, we&apos;ll email you an offer.</p>
          </Panel>
        )}

        {application.status === "admitted" && enrollment && (
          <>
            <Panel aria-label="Where your application is">
              <h2 className="text-xl font-semibold">You&apos;ve been offered a place</h2>
              <p className="mt-2 text-panel-muted">
                {application.startLevelName ? `You'll start at ${application.startLevelName}. ` : ""}
                {application.offerExpiresAt ? `Pay by ${formatDate(application.offerExpiresAt)} to confirm your place.` : ""}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {next && (
                  <Button variant="panel" size="lg" loading={busy === "pay"} onClick={accept}>
                    Accept and pay {formatMoney(next.amount)}
                  </Button>
                )}
                <ButtonLink href={`/admission-letter/${application._id}`} variant="panel-outline" size="lg">
                  View offer letter
                </ButtonLink>
              </div>
            </Panel>
            <Card padding="none" className="px-5">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground">
                    <th className="py-3 font-normal">Payment</th>
                    <th className="py-3 font-normal">Due</th>
                    <th className="py-3 text-right font-normal">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {enrollment.instalments.map((instalment) => (
                    <tr key={instalment.number}>
                      <td className="py-3 text-foreground">
                        {enrollment.instalments.length > 1 ? `Part ${instalment.number}` : "Full fee"}
                        {instalment.paidAt ? " (paid)" : ""}
                      </td>
                      <td className="py-3 text-muted-foreground">{formatDate(instalment.dueDate)}</td>
                      <td className="py-3 text-right tabular-nums text-foreground">{formatMoney(instalment.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </>
        )}

        {application.status === "enrolled" && (
          <Panel aria-label="Where your application is">
            <h2 className="text-xl font-semibold">You&apos;re in</h2>
            <p className="mt-2 max-w-2xl text-panel-muted">
              Your place is confirmed{application.startLevelName ? ` and you start at ${application.startLevelName}` : ""}.
              {cohort ? ` Your cohort starts on ${formatDate(cohort.startDate)}.` : ""}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink variant="panel" size="lg" href="/my-programmes">Go to your programmes</ButtonLink>
              <ButtonLink href={`/admission-letter/${application._id}`} size="lg" variant="panel-outline">
                Admission letter
              </ButtonLink>
            </div>
          </Panel>
        )}

        {ended && (
          <Card>
            <CardHeader
              title={
                application.status === "rejected"
                  ? "We couldn't offer you a place this time"
                  : application.status === "offer_expired"
                    ? "This offer has expired"
                    : "You withdrew this application"
              }
            />
            <p className="mt-2 text-sm text-muted-foreground">
              {application.status === "offer_expired"
                ? "The place wasn't paid for in time. Contact us if you'd still like to join."
                : "You can apply to a later cohort, or learn the programme on your own if it's offered."}
            </p>
            {programme && (
              <ButtonLink className="mt-4" href={`/programmes/${programme.slug}`} variant="secondary">
                See the programme
              </ButtonLink>
            )}
          </Card>
        )}

        {application.messageToApplicant && !["placement", "under_review"].includes(application.status) && (
          <Alert tone="info">{application.messageToApplicant}</Alert>
        )}

        {application.placement?.takenAt && !application.placement.skipped && application.placement.verdicts.length > 0 && (
          <Card>
            <CardHeader title="Your placement results" />
            <ul className="mt-3 divide-y divide-border">
              {application.placement.verdicts.map((verdict) => (
                <li key={verdict.skillId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="text-foreground">{verdict.skillName}</span>
                  <span className="flex items-center gap-2">
                    <span className="tabular-nums text-muted-foreground">{verdict.total ? `${verdict.percentage}%` : "Skipped"}</span>
                    <Badge tone={verdict.passed ? "success" : "neutral"} dot>{verdict.passed ? "Passed" : "Not yet"}</Badge>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card>
          <CardHeader title="Your answers" />
          <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Phone</dt>
              <dd className="text-foreground">{application.answers.phone}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Location</dt>
              <dd className="text-foreground">{application.answers.location}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Highest qualification</dt>
              <dd className="text-foreground">{application.answers.education}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Programming experience</dt>
              <dd className="text-foreground">{EXPERIENCE_LABELS[application.answers.programmingExperience]}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground">Why you want to join</dt>
              <dd className="whitespace-pre-line text-foreground">{application.answers.motivation}</dd>
            </div>
          </dl>
        </Card>

        {canWithdraw && (
          <div className="border-t border-border pt-6">
            {confirmWithdraw ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">Withdraw this application? Any place being held for you is released.</span>
                <Button size="sm" variant="secondary" className="text-danger" loading={busy === "withdraw"} onClick={withdraw}>
                  Withdraw
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirmWithdraw(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="ghost" className="text-danger" onClick={() => setConfirmWithdraw(true)}>
                Withdraw application
              </Button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
