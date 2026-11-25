"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Badge,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Input,
  PageHeader,
  PageLoader,
  Stat,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  type BadgeTone,
} from "@/components/ui";
import { CheckCircle, Clock, CreditCard, Search, Wallet } from "@/components/ui/icons";
import { getAllPayments, type AdminPayment } from "@/lib/api/payments";
import { formatDate, formatMoney, refField } from "@/lib/utils";

type StatusFilter = "all" | "success" | "pending" | "failed";

const filters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "success", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

const statusDisplay: Record<string, { label: string; tone: BadgeTone }> = {
  success: { label: "Paid", tone: "success" },
  pending: { label: "Pending", tone: "neutral" },
  failed: { label: "Failed", tone: "danger" },
};

function learnerName(payment: AdminPayment): string {
  const name = [refField(payment.userId, "firstName"), refField(payment.userId, "lastName")].filter(Boolean).join(" ");
  return name || "No name";
}

function learnerEmail(payment: AdminPayment): string {
  return refField(payment.userId, "email") ?? (typeof payment.userId === "string" ? payment.userId : "Unknown learner");
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const load = useCallback(async () => {
    try {
      const data = await getAllPayments();
      setPayments([...data].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (payments ?? []).filter((payment) => {
      if (status !== "all" && payment.status !== status) return false;
      if (!term) return true;
      return [learnerName(payment), learnerEmail(payment), refField(payment.courseId, "title") ?? "", payment.reference].some((value) =>
        value.toLowerCase().includes(term)
      );
    });
  }, [payments, query, status]);

  const header = <PageHeader title="Payments" description="Every course purchase on the platform, including checkouts that weren't finished." />;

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

  const paid = payments.filter((payment) => payment.status === "success");
  const counts: Record<StatusFilter, number> = {
    all: payments.length,
    success: paid.length,
    pending: payments.filter((payment) => payment.status === "pending").length,
    failed: payments.filter((payment) => payment.status === "failed").length,
  };
  const revenue = paid.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <>
      {header}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Revenue" value={formatMoney(revenue)} icon={<Wallet />} />
        <Stat label="Paid" value={counts.success} icon={<CheckCircle />} tone="success" />
        <Stat label="Unfinished checkouts" value={counts.pending} icon={<Clock />} hint={`${counts.failed} failed`} />
      </div>

      {payments.length === 0 ? (
        <Card className="mt-6">
          <EmptyState icon={<CreditCard className="size-5" />} title="No payments yet" description="Payments appear here when learners buy a paid course." />
        </Card>
      ) : (
        <>
          <div className="mb-4 mt-8 flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex-1">
              <Input
                type="search"
                aria-label="Search payments"
                placeholder="Search by name, email, course or reference"
                icon={<Search />}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {filters.map((option) => (
                <Chip key={option.value} selected={status === option.value} count={counts[option.value]} onClick={() => setStatus(option.value)}>
                  {option.label}
                </Chip>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <Card>
              <EmptyState title="No payments match" description="Try a different search or status." />
            </Card>
          ) : (
            <Table>
              <THead>
                <tr>
                  <TH>Date</TH>
                  <TH>Learner</TH>
                  <TH>Course</TH>
                  <TH>Reference</TH>
                  <TH align="right">Amount</TH>
                  <TH>Status</TH>
                </tr>
              </THead>
              <TBody>
                {visible.map((payment) => {
                  const display = statusDisplay[payment.status] ?? { label: payment.status, tone: "neutral" as BadgeTone };
                  return (
                    <TR key={payment._id}>
                      <TD label="Date">
                        <span className="whitespace-nowrap text-muted-foreground">{formatDate(payment.paidAt ?? payment.createdAt)}</span>
                      </TD>
                      <TD label="Learner">
                        <span className="block text-foreground">{learnerName(payment)}</span>
                        <span className="block break-all text-xs text-muted-foreground">{learnerEmail(payment)}</span>
                      </TD>
                      <TD label="Course">
                        <span className="text-foreground">{refField(payment.courseId, "title") ?? "Course"}</span>
                      </TD>
                      <TD label="Reference">
                        <span className="break-all font-mono text-xs text-muted-foreground">{payment.reference}</span>
                      </TD>
                      <TD label="Amount" align="right">
                        <span className="font-semibold tabular-nums text-foreground">{formatMoney(payment.amount)}</span>
                      </TD>
                      <TD label="Status">
                        <Badge tone={display.tone} dot>
                          {display.label}
                        </Badge>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </>
      )}
    </>
  );
}
