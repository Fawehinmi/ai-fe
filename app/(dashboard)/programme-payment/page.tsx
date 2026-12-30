"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ButtonLink, Card, ErrorState, Facts, PageLoader, Panel } from "@/components/ui";
import { Check } from "@/components/ui/icons";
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

  return (
    <div className="mx-auto max-w-2xl">
      <Panel aria-label="Payment received">
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <Check className="size-6" />
          Payment received
        </h1>
        <p className="mt-2 text-panel-muted">
          {summary.programme?.title ? `You're enrolled in ${summary.programme.title}.` : "Your payment was recorded."}{" "}
          {summary.accessExpiresAt ? `Your access runs until ${formatDate(summary.accessExpiresAt)}.` : ""}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/my-programmes" variant="panel" size="lg">
            Go to your programmes
          </ButtonLink>
          {summary.programme?.slug && (
            <ButtonLink href={`/programmes/${summary.programme.slug}`} variant="panel-outline" size="lg">
              See the courses
            </ButtonLink>
          )}
        </div>
      </Panel>

      <Facts
        className="mt-6"
        items={[
          { label: "Status", value: ENROLLMENT_STATUS_LABELS[summary.status] ?? summary.status },
          { label: "Paid so far", value: `${formatMoney(summary.amountPaid)} of ${formatMoney(summary.totalPrice)}` },
          ...(summary.nextInstalment
            ? [{ label: "Next payment", value: `${formatMoney(summary.nextInstalment.amount)} due ${formatDate(summary.nextInstalment.dueDate)}` }]
            : []),
        ]}
      />
    </div>
  );
}
