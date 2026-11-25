"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ButtonLink, Card, ErrorState, PageLoader } from "@/components/ui";
import { CheckCircle } from "@/components/ui/icons";
import { ENROLLMENT_STATUS_LABELS, verifyProgrammePayment, type ProgrammePaymentSummary } from "@/lib/api/programme-enrollments";
import { formatDate, formatMoney } from "@/lib/utils";

export default function ProgrammePaymentPage() {
  return (
    <Suspense fallback={<PageLoader label="Confirming your payment" />}>
      <PaymentResult />
    </Suspense>
  );
}

function PaymentResult() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? searchParams.get("trxref");
  const [summary, setSummary] = useState<ProgrammePaymentSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const confirm = useCallback(async () => {
    if (!reference) {
      setError("This page needs a payment reference. Open it from the Paystack payment page.");
      return;
    }
    setError(null);
    try {
      setSummary(await verifyProgrammePayment(reference));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Your payment couldn't be confirmed.");
    }
  }, [reference]);

  useEffect(() => {
    confirm();
  }, [confirm]);

  if (error) {
    return (
      <Card className="mx-auto max-w-xl">
        <ErrorState
          title="We couldn't confirm your payment"
          description={`${error} If money left your account, it will be matched automatically within a few minutes.`}
          onRetry={reference ? confirm : undefined}
        />
      </Card>
    );
  }
  if (!summary) return <PageLoader label="Confirming your payment" />;

  const fullyPaid = !summary.nextInstalment;

  return (
    <Card className="mx-auto max-w-xl">
      <div className="flex flex-col items-center py-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckCircle className="size-6" />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-foreground">Payment received</h1>
        <p className="mt-2 max-w-md text-muted-foreground">
          {summary.programme?.title ? `You're enrolled in ${summary.programme.title}.` : "Your payment was recorded."}{" "}
          {summary.accessExpiresAt ? `Your access runs until ${formatDate(summary.accessExpiresAt)}.` : ""}
        </p>

        <dl className="mt-6 grid w-full grid-cols-2 gap-4 rounded-md border border-border p-4 text-left text-sm">
          <div>
            <dt className="text-muted-foreground">Status</dt>
            <dd className="font-medium text-foreground">{ENROLLMENT_STATUS_LABELS[summary.status] ?? summary.status}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Paid so far</dt>
            <dd className="font-medium text-foreground">
              {formatMoney(summary.amountPaid)} of {formatMoney(summary.totalPrice)}
            </dd>
          </div>
          {!fullyPaid && summary.nextInstalment && (
            <div className="col-span-2">
              <dt className="text-muted-foreground">Next payment</dt>
              <dd className="font-medium text-foreground">
                {formatMoney(summary.nextInstalment.amount)} due {formatDate(summary.nextInstalment.dueDate)}
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/my-programmes">Go to your programmes</ButtonLink>
          {summary.programme?.slug && (
            <ButtonLink href={`/programmes/${summary.programme.slug}`} variant="secondary">
              See the courses
            </ButtonLink>
          )}
        </div>
      </div>
    </Card>
  );
}
