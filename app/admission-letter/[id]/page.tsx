"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, ErrorState, PageLoader } from "@/components/ui";
import { applicationCohort, applicationProgramme, getAdmissionLetter, type AdmissionLetter } from "@/lib/api/applications";
import { LEARNING_MODE_LABELS, type LearningMode } from "@/lib/api/cohorts";
import { CERTIFICATE_TYPE_LABELS, type CertificateType } from "@/lib/api/programmes";
import { formatDate, formatMoney } from "@/lib/utils";

export default function AdmissionLetterPage() {
  const { id } = useParams<{ id: string }>();
  const [letter, setLetter] = useState<AdmissionLetter | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setLetter(await getAdmissionLetter(id));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <div className="page-width py-10">
        <Card>
          <ErrorState title="The letter didn't load" onRetry={load} />
        </Card>
      </div>
    );
  }
  if (!letter) return <PageLoader />;

  const { application, applicant, institute } = letter;
  const programme = applicationProgramme(application);
  const cohort = applicationCohort(application);
  const enrollment = application.enrollment;
  const enrolled = application.status === "enrolled";

  return (
    <div className="min-h-dvh bg-background py-8 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-3xl items-center justify-between px-4 print:hidden">
        <Link href={`/applications/${application._id}`} className="text-sm text-muted-foreground hover:text-foreground">
          Back to your application
        </Link>
        <Button size="sm" onClick={() => window.print()}>
          Print or save as PDF
        </Button>
      </div>

      <article className="mx-auto max-w-3xl rounded-lg border border-border bg-surface p-8 text-foreground sm:p-12 print:rounded-none print:border-0 print:p-0 print:text-black">
        <header className="flex items-start justify-between gap-6 border-b border-border pb-6">
          <div>
            {institute.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={institute.logoUrl} alt={institute.instituteName} className="h-10 w-auto" />
            ) : (
              <p className="text-xl font-semibold">{institute.instituteName}</p>
            )}
            {institute.tagline && <p className="mt-1 text-sm text-muted-foreground">{institute.tagline}</p>}
          </div>
          <div className="text-right text-sm text-muted-foreground">
            {institute.address && <p className="whitespace-pre-line">{institute.address}</p>}
            {institute.contactEmail && <p>{institute.contactEmail}</p>}
            {institute.phone && <p>{institute.phone}</p>}
          </div>
        </header>

        <p className="mt-6 text-sm text-muted-foreground">{formatDate(letter.issuedAt)}</p>
        <h1 className="mt-4 text-2xl font-semibold">{enrolled ? "Letter of admission" : "Offer of admission"}</h1>

        <p className="mt-6">Dear {applicant.name},</p>
        <p className="mt-4 leading-relaxed">
          {enrolled
            ? `We are pleased to confirm your admission to ${programme?.title}.`
            : `We are pleased to offer you a place in ${programme?.title}.`}{" "}
          The details of your {enrolled ? "admission" : "offer"} are below.
        </p>

        <dl className="mt-6 grid gap-x-8 gap-y-3 rounded-md border border-border p-5 text-sm sm:grid-cols-2">
          {applicant.studentId && enrolled && (
            <div>
              <dt className="text-muted-foreground">Student ID</dt>
              <dd className="font-mono font-medium">{applicant.studentId}</dd>
            </div>
          )}
          <div>
            <dt className="text-muted-foreground">Programme</dt>
            <dd className="font-medium">{programme?.title}</dd>
          </div>
          {programme?.certificateType && (
            <div>
              <dt className="text-muted-foreground">Award</dt>
              <dd className="font-medium">{CERTIFICATE_TYPE_LABELS[programme.certificateType as CertificateType] ?? programme.certificateType}</dd>
            </div>
          )}
          {cohort && (
            <div>
              <dt className="text-muted-foreground">Cohort</dt>
              <dd className="font-medium">{cohort.name}</dd>
            </div>
          )}
          {cohort && (
            <div>
              <dt className="text-muted-foreground">Starts</dt>
              <dd className="font-medium">{formatDate(cohort.startDate)}</dd>
            </div>
          )}
          {cohort && (
            <div>
              <dt className="text-muted-foreground">Mode of study</dt>
              <dd className="font-medium">
                {LEARNING_MODE_LABELS[cohort.mode as LearningMode] ?? cohort.mode}
                {cohort.venue && cohort.mode !== "online" ? `, ${cohort.venue}` : ""}
              </dd>
            </div>
          )}
          {application.startLevelName && (
            <div>
              <dt className="text-muted-foreground">Starting level</dt>
              <dd className="font-medium">{application.startLevelName}</dd>
            </div>
          )}
        </dl>

        {enrollment && enrollment.totalPrice > 0 && (
          <section className="mt-6">
            <h2 className="font-semibold">Fees</h2>
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 font-medium">Payment</th>
                  <th className="py-2 font-medium">Due</th>
                  <th className="py-2 text-right font-medium">Amount</th>
                  <th className="py-2 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {enrollment.instalments.map((instalment) => (
                  <tr key={instalment.number} className="border-b border-border">
                    <td className="py-2">{enrollment.instalments.length > 1 ? `Part ${instalment.number}` : "Full fee"}</td>
                    <td className="py-2">{formatDate(instalment.dueDate)}</td>
                    <td className="py-2 text-right tabular-nums">{formatMoney(instalment.amount)}</td>
                    <td className="py-2 text-right">{instalment.paidAt ? "Paid" : "Due"}</td>
                  </tr>
                ))}
                <tr>
                  <td className="py-2 font-medium" colSpan={2}>
                    Total
                  </td>
                  <td className="py-2 text-right font-medium tabular-nums">{formatMoney(enrollment.totalPrice)}</td>
                  <td />
                </tr>
              </tbody>
            </table>
          </section>
        )}

        {!enrolled && application.offerExpiresAt && (
          <p className="mt-6 leading-relaxed">
            To accept this offer, pay {enrollment?.instalments.length && enrollment.instalments.length > 1 ? "the first part of the fee" : "the fee"} by{" "}
            <span className="font-medium">{formatDate(application.offerExpiresAt)}</span>. After that date the place may be offered to
            someone else.
          </p>
        )}

        <p className="mt-6 leading-relaxed">We look forward to learning with you.</p>
        <p className="mt-8">Admissions Office</p>
        <p className="font-medium">{institute.instituteName}</p>
      </article>
    </div>
  );
}
