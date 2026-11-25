"use client";

import { useCallback, useEffect, useState } from "react";
import { CourseThumb } from "@/components/courses/CourseThumb";
import { Badge, ButtonLink, Card, EmptyState, ErrorState, PageHeader, PageLoader, Stat, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { CreditCard, Wallet } from "@/components/ui/icons";
import { getMyPayments, type Payment } from "@/lib/api/student";
import { formatDate, formatMoney, refField } from "@/lib/utils";

export default function StudentPaymentsPage() {
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setPayments(await getMyPayments());
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const header = <PageHeader title="Payments" description="Your course purchases and their payment references." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Payments didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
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

  const successful = payments.filter((payment) => payment.status === "success");
  const total = successful.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <>
      {header}

      {payments.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CreditCard className="size-5" />}
            title="No payments yet"
            description="When you buy a paid course, the payment appears here."
            action={<ButtonLink href="/courses">Browse courses</ButtonLink>}
          />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
            <Stat label="Total spent" value={formatMoney(total)} icon={<Wallet />} />
            <Stat label="Successful payments" value={successful.length} icon={<CreditCard />} />
          </div>

          <Table className="mt-8">
            <THead>
              <tr>
                <TH>Course</TH>
                <TH>Reference</TH>
                <TH>Date</TH>
                <TH align="right">Amount</TH>
                <TH>Status</TH>
              </tr>
            </THead>
            <TBody>
              {payments.map((payment) => {
                const title = refField(payment.courseId, "title") ?? "Course";
                const paid = payment.status === "success";
                return (
                  <TR key={payment._id}>
                    <TD>
                      <div className="flex items-center gap-3">
                        <CourseThumb src={refField(payment.courseId, "thumbnail")} className="size-10 rounded-md" />
                        <span className="min-w-0 truncate font-medium text-foreground">{title}</span>
                      </div>
                    </TD>
                    <TD label="Reference">
                      <span className="break-all font-mono text-xs text-muted-foreground">{payment.reference}</span>
                    </TD>
                    <TD label="Date">
                      <span className="whitespace-nowrap text-muted-foreground">{formatDate(payment.createdAt)}</span>
                    </TD>
                    <TD label="Amount" align="right">
                      <span className="font-semibold tabular-nums text-foreground">{formatMoney(payment.amount)}</span>
                    </TD>
                    <TD label="Status">
                      <Badge tone={paid ? "success" : "danger"} dot>
                        {paid ? "Paid" : "Failed"}
                      </Badge>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        </>
      )}
    </>
  );
}
