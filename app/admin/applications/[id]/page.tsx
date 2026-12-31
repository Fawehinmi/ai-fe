"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardHeader,
  ErrorState,
  Field,
  PageHeader,
  PageLoader,
  useErrorDialog,
} from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import {
  admitApplication,
  APPLICATION_STATUS_LABELS,
  applicationCohort,
  applicationProgramme,
  EXPERIENCE_LABELS,
  getApplicationForStaff,
  rejectApplication,
  saveApplicationNote,
  waitlistApplication,
  type StaffApplication,
} from "@/lib/api/applications";
import { personName } from "@/lib/api/cohorts";
import { ENROLLMENT_STATUS_LABELS } from "@/lib/api/programme-enrollments";
import { ADMITTABLE, APPLICATION_TONES } from "@/lib/application-status";
import { formatDate, formatMoney } from "@/lib/utils";

export default function ApplicationReviewPage() {
  const { id } = useParams<{ id: string }>();
  const showError = useErrorDialog();

  const [application, setApplication] = useState<StaffApplication | null>(null);
  const [failed, setFailed] = useState(false);
  const [startLevelId, setStartLevelId] = useState("");
  const [message, setMessage] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<"admit" | "waitlist" | "reject" | "note" | null>(null);
  const [confirmReject, setConfirmReject] = useState(false);

  const apply = useCallback((data: StaffApplication) => {
    setApplication(data);
    setStartLevelId(data.startLevelId ?? data.placement?.recommendedLevelId ?? data.levels?.[0]?._id ?? "");
    setNote(data.staffNote ?? "");
  }, []);

  const load = useCallback(async () => {
    try {
      apply(await getApplicationForStaff(id));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [id, apply]);

  useEffect(() => {
    load();
  }, [load]);

  async function decide(kind: "admit" | "waitlist" | "reject") {
    if (!application) return;
    setBusy(kind);
    try {
      const body = { message: message.trim() || undefined };
      const updated =
        kind === "admit"
          ? await admitApplication(application._id, { ...body, startLevelId: startLevelId || undefined })
          : kind === "waitlist"
            ? await waitlistApplication(application._id, body)
            : await rejectApplication(application._id, body);
      apply(updated);
      setMessage("");
      setConfirmReject(false);
      toast.success(kind === "admit" ? "Offer sent" : kind === "waitlist" ? "Added to the waiting list" : "Decision sent");
    } catch (error) {
      showError({ title: "The decision wasn't saved", error });
    } finally {
      setBusy(null);
    }
  }

  async function saveNote() {
    if (!application) return;
    setBusy("note");
    try {
      apply(await saveApplicationNote(application._id, note));
      toast.success("Note saved");
    } catch (error) {
      showError({ title: "The note wasn't saved", error });
    } finally {
      setBusy(null);
    }
  }

  const back = (
    <Link href="/admin/applications" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Applications
    </Link>
  );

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

  const person = typeof application.userId === "object" ? application.userId : null;
  const name = person ? [person.firstName, person.lastName].filter(Boolean).join(" ") || person.email : "Applicant";
  const programme = applicationProgramme(application);
  const cohort = applicationCohort(application);
  const levels = application.levels ?? [];
  const canDecide = ADMITTABLE.includes(application.status);
  const enrollment = application.enrollment;
  const capacity = cohort?.capacity ?? null;
  const full = capacity !== null && (application.placesTaken ?? 0) >= capacity;
  const decidedBy = application.decidedBy && typeof application.decidedBy === "object" ? personName(application.decidedBy) : null;

  return (
    <>
      {back}
      <PageHeader
        title={name}
        description={`${programme?.title ?? "Programme"}${cohort ? `, ${cohort.name} cohort` : ""}`}
        meta={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <Badge tone={APPLICATION_TONES[application.status] ?? "neutral"} dot>
              {APPLICATION_STATUS_LABELS[application.status] ?? application.status}
            </Badge>
            <span>Applied {formatDate(application.submittedAt)}</span>
            {decidedBy && application.decidedAt && (
              <span>
                Decided by {decidedBy} on {formatDate(application.decidedAt)}
              </span>
            )}
          </span>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <Card padding="none" className="divide-y divide-border">
          <section aria-label="Why they want to join" className="p-5 sm:p-6">
            <h2 className="font-semibold text-foreground">Why they want to join</h2>
            <p className="mt-2 max-w-prose whitespace-pre-line text-foreground">{application.answers.motivation}</p>
          </section>

          <section aria-label="About the applicant" className="p-5 sm:p-6">
            <h2 className="font-semibold text-foreground">About the applicant</h2>
            <dl className="mt-4 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              <Detail label="Programming experience" value={EXPERIENCE_LABELS[application.answers.programmingExperience]} />
              <Detail label="Current work or study" value={application.answers.occupation} />
              <Detail label="Highest qualification" value={application.answers.education} />
              <Detail label="Location" value={application.answers.location} />
              <Detail label="Email" value={person?.email} />
              <Detail label="Phone" value={application.answers.phone} />
              <Detail label="Heard about us" value={application.answers.howHeard} />
              {person?.studentId && <Detail label="Student ID" value={person.studentId} />}
            </dl>
          </section>

          <section aria-label="Placement test" className="p-5 sm:p-6">
            <h2 className="font-semibold text-foreground">Placement test</h2>
            {application.status === "placement" ? (
              <p className="mt-3 text-sm text-muted-foreground">The applicant hasn&apos;t taken the test yet. You can still decide now.</p>
            ) : application.placement?.skipped ? (
              <p className="mt-3 text-sm text-muted-foreground">The applicant skipped the test and chose to start at the beginning.</p>
            ) : application.placement?.verdicts?.length ? (
              <>
                <p className="mt-3 text-sm text-foreground">
                  Suggested start: <span className="font-medium">{application.recommendedLevelName ?? "the beginning"}</span>
                </p>
                <ul className="mt-4 divide-y divide-border border-y border-border text-sm">
                  {application.placement.verdicts.map((verdict) => (
                    <li key={verdict.skillId} className="flex items-center justify-between gap-4 py-3">
                      <span className="min-w-0">
                        <span className="block font-medium text-foreground">{verdict.skillName}</span>
                        <span className="block text-muted-foreground">{levels.find((level) => level._id === verdict.levelId)?.name ?? ""}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-4">
                        <span className="tabular-nums text-muted-foreground">{verdict.total ? `${verdict.correct} of ${verdict.total} right` : "Skipped"}</span>
                        <span className="w-20">
                          <Badge tone={verdict.passed ? "success" : "neutral"} dot>
                            {verdict.passed ? "Passed" : "Not yet"}
                          </Badge>
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">No placement questions applied to this programme.</p>
            )}
          </section>

          <section aria-label="Staff notes" className="p-5 sm:p-6">
            <h2 className="font-semibold text-foreground">Staff notes</h2>
            <p className="mt-1 text-sm text-muted-foreground">Only staff see these.</p>
            <TextArea className="mt-4" rows={4} aria-label="Staff notes" value={note} onChange={(event) => setNote(event.target.value)} />
            <Button className="mt-3" size="sm" variant="secondary" loading={busy === "note"} disabled={note === (application.staffNote ?? "")} onClick={saveNote}>
              Save note
            </Button>
          </section>
        </Card>

        <div className="space-y-6 lg:sticky lg:top-20">
          <Card>
            <CardHeader title="Decision" />
            {cohort && (
              <p className="mt-2 text-sm text-muted-foreground">
                {cohort.name} starts {formatDate(cohort.startDate)}.{" "}
                {capacity !== null ? `${application.placesTaken ?? 0} of ${capacity} places taken.` : "No place limit."}
              </p>
            )}

            {canDecide ? (
              <div className="mt-4 space-y-4">
                {levels.length > 0 && (
                  <Field label="Starting level" htmlFor="decision-level">
                    <SelectInput id="decision-level" value={startLevelId} onChange={(event) => setStartLevelId(event.target.value)}>
                      {[...levels]
                        .sort((a, b) => a.order - b.order)
                        .map((level) => (
                          <option key={level._id} value={level._id}>
                            {level.name}
                            {level._id === application.placement?.recommendedLevelId ? " (suggested)" : ""}
                          </option>
                        ))}
                    </SelectInput>
                  </Field>
                )}
                <Field label="Message to the applicant (optional)" htmlFor="decision-message">
                  <TextArea id="decision-message" rows={3} value={message} onChange={(event) => setMessage(event.target.value)} />
                </Field>
                <p className="text-xs text-muted-foreground">Included in the decision email.</p>

                {full && <Alert tone="warning">The cohort is full. Put the applicant on the waiting list instead.</Alert>}

                <Button fullWidth loading={busy === "admit"} disabled={full || busy !== null} onClick={() => decide("admit")}>
                  {cohort && cohort.price > 0 ? "Offer a place" : "Admit"}
                </Button>
                {cohort && cohort.price > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Sends an offer for {formatMoney(cohort.price)}
                    {cohort.instalmentCount > 1 ? ` in ${cohort.instalmentCount} parts` : ""}. The place is held for 14 days.
                  </p>
                )}
                {application.status !== "waitlisted" && (
                  <Button fullWidth variant="outline" loading={busy === "waitlist"} disabled={busy !== null} onClick={() => decide("waitlist")}>
                    Put on the waiting list
                  </Button>
                )}
                {confirmReject ? (
                  <div className="space-y-2 rounded-md bg-danger-soft p-3">
                    <p className="text-sm text-foreground">Tell the applicant they weren&apos;t successful?</p>
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" className="text-danger" loading={busy === "reject"} onClick={() => decide("reject")}>
                        Yes, send it
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmReject(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button fullWidth variant="danger-ghost" disabled={busy !== null} onClick={() => setConfirmReject(true)}>
                    Not successful
                  </Button>
                )}
              </div>
            ) : application.status === "admitted" ? (
              <div className="mt-4 space-y-2 text-sm">
                <p className="text-foreground">
                  Offer sent{application.startLevelName ? ` to start at ${application.startLevelName}` : ""}.
                </p>
                {application.offerExpiresAt && (
                  <p className="text-muted-foreground">Waiting for payment until {formatDate(application.offerExpiresAt)}.</p>
                )}
              </div>
            ) : application.status === "enrolled" ? (
              <p className="mt-4 text-sm text-foreground">
                Enrolled{application.startLevelName ? `, starting at ${application.startLevelName}` : ""}.
              </p>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                {application.status === "withdrawn" ? "The applicant withdrew." : "No further decision is needed."}
              </p>
            )}

            {application.messageToApplicant && !canDecide && (
              <div className="mt-4 border-t border-border pt-3">
                <p className="text-xs text-muted-foreground">Message sent</p>
                <p className="mt-1 whitespace-pre-line text-sm text-foreground">{application.messageToApplicant}</p>
              </div>
            )}
          </Card>

          {enrollment && (
            <Card>
              <CardHeader title="Payment" />
              <p className="mt-2 text-sm text-muted-foreground">
                {ENROLLMENT_STATUS_LABELS[enrollment.status] ?? enrollment.status}. Paid {formatMoney(enrollment.amountPaid)} of{" "}
                {formatMoney(enrollment.totalPrice)}.
              </p>
              <ul className="mt-3 divide-y divide-border text-sm">
                {enrollment.instalments.map((instalment) => (
                  <li key={instalment.number} className="flex items-center justify-between gap-3 py-2">
                    <span className="text-foreground">
                      {enrollment.instalments.length > 1 ? `Part ${instalment.number}` : "Full fee"}, due {formatDate(instalment.dueDate)}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="tabular-nums text-muted-foreground">{formatMoney(instalment.amount)}</span>
                      {instalment.paidAt ? <Badge tone="success">Paid</Badge> : <Badge>Due</Badge>}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground">{value?.trim() ? value : "Not given"}</dd>
    </div>
  );
}
