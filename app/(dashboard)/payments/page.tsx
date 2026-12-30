"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge, ButtonLink, Card, EmptyState, ErrorState, Facts, PageHeader, PageLoader, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { CreditCard } from "@/components/ui/icons";
import { request } from "@/lib/api/http";
import { formatDate, formatMoney } from "@/lib/utils";

interface MyPayment {
  _id: string;
  type: "course" | "programme";
  description?: string;
  courseId?: { _id: string; title?: string } | string | null;
  programmeId?: { _id: string; title?: string; slug?: string } | string | null;
  cohortId?: { _id: string; name?: string } | string | null;
  reference: string;
  amount: number;
  status: "success" | "failed" | "pending";
  createdAt: string;
  paidAt?: string;
}

function label(payment: MyPayment): string {
  if (payment.description) return payment.description;
  if (payment.programmeId && typeof payment.programmeId === "object" && payment.programmeId.title) return payment.programmeId.title;
  if (payment.courseId && typeof payment.courseId === "object" && payment.courseId.title) return payment.courseId.title;
  return "Payment";
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<MyPayment[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setPayments((await request<MyPayment[]>("/api/student/payments", undefined, "Payments couldn't be loaded.")) ?? []);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const header = <PageHeader title="Payments" description="Everything you've paid for, courses and programmes." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState title="Payments didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!payments) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  const paid = payments.filter((payment) => payment.status === "success");
  const total = paid.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <>
      {header}

      {payments.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CreditCard className="size-5" />}
            title="No payments yet"
            description="When you buy a course or join a programme, the payment shows up here."
            action={<ButtonLink href="/courses">Browse courses</ButtonLink>}
          />
        </Card>
      ) : (
        <>
          <Facts
            className="mb-6"
            items={[
              { label: "Total paid", value: formatMoney(total) },
              { label: "Payments", value: paid.length },
            ]}
          />
          <Table>
            <THead>
              <tr>
                <TH>Date</TH>
                <TH>For</TH>
                <TH>Reference</TH>
                <TH align="right">Amount</TH>
                <TH>Status</TH>
              </tr>
            </THead>
            <TBody>
              {payments.map((payment) => (
                <TR key={payment._id}>
                  <TD label="Date">
                    <span className="whitespace-nowrap text-muted-foreground">{formatDate(payment.paidAt ?? payment.createdAt)}</span>
                  </TD>
                  <TD label="For">
                    <span className="text-foreground">{label(payment)}</span>
                  </TD>
                  <TD label="Reference">
                    <span className="break-all text-muted-foreground">{payment.reference}</span>
                  </TD>
                  <TD label="Amount" align="right">
                    <span className="font-medium tabular-nums text-foreground">{formatMoney(payment.amount)}</span>
                  </TD>
                  <TD label="Status">
                    {payment.status === "success" ? (
                      <Badge tone="success" dot>
                        Paid
                      </Badge>
                    ) : payment.status === "pending" ? (
                      <Badge dot>Pending</Badge>
                    ) : (
                      <Badge tone="danger" dot>
                        Failed
                      </Badge>
                    )}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </>
      )}
    </>
  );
}
