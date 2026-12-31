"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Card, ErrorState, Field, Input, PageHeader, PageLoader, Panel, Table, TBody, TD, TH, THead, TR, useErrorDialog } from "@/components/ui";
import { Download } from "@/components/ui/icons";
import { Bar, Section } from "@/components/dashboards/Section";
import { dateShort, getOverview, getPaymentsReport, naira, type Overview } from "@/lib/api/dashboards";
import { cn } from "@/lib/utils";

function change(now: number, before: number): string {
  if (!before) return now ? "New this month" : "No payments yet";
  const percent = Math.round(((now - before) / before) * 100);
  return `${percent >= 0 ? "Up" : "Down"} ${Math.abs(percent)}% on last month`;
}

/** Fits under a chart bar: ₦750k, ₦1.84m */
function shortNaira(amount: number): string {
  if (amount >= 1_000_000) return `₦${(amount / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}m`;
  if (amount >= 1_000) return `₦${Math.round(amount / 1_000)}k`;
  return `₦${amount}`;
}

const iso = (date: Date) => date.toISOString().slice(0, 10);

export default function OverviewPage() {
  const showError = useErrorDialog();
  const [data, setData] = useState<Overview | null>(null);
  const [failed, setFailed] = useState(false);
  const [from, setFrom] = useState(iso(new Date(new Date().getFullYear(), new Date().getMonth(), 1)));
  const [to, setTo] = useState(iso(new Date()));
  const [downloading, setDownloading] = useState(false);
  const load = () => getOverview().then((result) => { setData(result); setFailed(false); }).catch(() => setFailed(true));
  useEffect(() => { load(); }, []);

  async function download() {
    setDownloading(true);
    try {
      const rows = await getPaymentsReport(from, to);
      const escape = (value: unknown) => { const text = String(value ?? ""); return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text; };
      const lines = [["Date", "Reference", "Name", "Email", "Student ID", "Type", "Purpose", "Description", "Amount (NGN)"], ...rows.map((row) => [new Date(row.paidAt).toISOString().slice(0, 16).replace("T", " "), row.reference, row.name, row.email, row.studentId, row.type, row.purpose, row.description, row.amount])];
      const url = URL.createObjectURL(new Blob(["\uFEFF" + lines.map((line) => line.map(escape).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `AI-BBI payments ${from} to ${to}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      showError({ title: "The report didn't download", error });
    } finally {
      setDownloading(false);
    }
  }

  if (failed) return <Card><ErrorState title="The dashboard didn't load" onRetry={load} /></Card>;
  if (!data) return <PageLoader />;
  const peak = Math.max(1, ...data.revenue.months.map((month) => month.course + month.programme));

  const waiting = [
    { href: "/admin/applications", label: "applications to decide", one: "application to decide", value: data.admissions.awaitingDecision },
    { href: "/admin/enquiries", label: "new enquiries", one: "new enquiry", value: data.attention.newEnquiries },
    { href: "/admin/marking", label: "pieces of work to mark", one: "piece of work to mark", value: data.attention.markingBacklog },
    { href: "/admin/reports", label: "reported posts", one: "reported post", value: data.attention.openReports },
  ];
  const nothingWaiting = waiting.every((item) => !item.value);

  return (
    <div className="space-y-10">
      <PageHeader title="Overview" className="mb-0" />

      <Panel aria-label="Waiting for you">
        <h2 className="text-lg font-semibold">{nothingWaiting ? "Nothing is waiting for you" : "Waiting for you"}</h2>
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4">
          {waiting.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="group block rounded-md focus-visible:outline-white">
                <span className={cn("block text-2xl font-semibold tabular-nums", !item.value && "text-panel-muted")}>{item.value}</span>
                <span className="mt-1 block text-sm text-panel-muted underline-offset-4 group-hover:text-white group-hover:underline">
                  {item.value === 1 ? item.one : item.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Panel>

      <Section title="Money">
        <div className="grid overflow-hidden rounded-lg border border-border bg-surface lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Paid this month</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{naira(data.revenue.thisMonth)}</p>
                <p className="mt-1 text-sm text-muted-foreground">{change(data.revenue.thisMonth, data.revenue.lastMonth)}</p>
              </div>
              <p className="flex gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-2"><span className="size-2.5 rounded-[2px] bg-primary" /> Programmes</span>
                <span className="flex items-center gap-2"><span className="size-2.5 rounded-[2px] bg-primary/35" /> Short courses</span>
              </p>
            </div>
            <div className="mt-6 flex h-44 items-end gap-3 border-b border-border sm:gap-6" role="img" aria-label={data.revenue.months.map((month) => `${month.month}: ${naira(month.course + month.programme)}`).join(", ")}>
              {data.revenue.months.map((month) => (
                <div key={month.month} title={`${month.month}: programmes ${naira(month.programme)}, short courses ${naira(month.course)}`} className="flex h-full flex-1 flex-col items-center justify-end gap-0.5">
                  <div className="w-full max-w-12 rounded-t-[3px] bg-primary" style={{ height: `${(month.programme / peak) * 100}%` }} />
                  <div className="w-full max-w-12 bg-primary/35" style={{ height: `${(month.course / peak) * 100}%` }} />
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-3 sm:gap-6">
              {data.revenue.months.map((month) => (
                <div key={month.month} className="min-w-0 flex-1 text-center">
                  <p className="text-xs font-medium tabular-nums text-foreground">{shortNaira(month.course + month.programme)}</p>
                  <p className="text-xs text-muted-foreground">{month.month}</p>
                </div>
              ))}
            </div>
          </div>
          <dl className="divide-y divide-border border-t border-border lg:border-l lg:border-t-0">
            <Figure label="Paid this year" value={naira(data.revenue.thisYear)} />
            <Figure label="Still owed" value={naira(data.owed.outstanding)} />
            <Figure
              label="Overdue"
              value={naira(data.owed.overdue)}
              danger={data.owed.overdue > 0}
              detail={data.owed.overdue ? `${data.owed.overdueLearners} learner${data.owed.overdueLearners === 1 ? "" : "s"}` : undefined}
            />
            <div className="px-5 py-4">
              <Link href="/admin/learners" className="text-sm font-medium text-primary underline-offset-4 hover:underline">See who owes</Link>
            </div>
          </dl>
        </div>
      </Section>

      <Section title="Cohorts" action={{ href: "/admin/cohorts", label: "All cohorts" }}>
        {data.cohorts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No cohort is open or running.</p>
        ) : (
          <Table>
            <THead>
              <tr>
                <TH>Cohort</TH>
                <TH align="right">Places</TH>
                <TH>Fees collected</TH>
                <TH align="right">Attendance</TH>
              </tr>
            </THead>
            <TBody>
              {data.cohorts.map((cohort) => (
                <TR key={cohort._id}>
                  <TD>
                    <span className="block font-medium text-foreground">{cohort.name}</span>
                    <span className="block text-sm text-muted-foreground">{cohort.programme}, {cohort.status === "running" ? "running" : `starts ${dateShort(cohort.startDate)}`}</span>
                  </TD>
                  <TD label="Places" align="right"><span className="tabular-nums">{cohort.places}{cohort.capacity ? ` of ${cohort.capacity}` : ""}</span></TD>
                  <TD label="Fees collected">
                    <span className="flex items-center gap-3">
                      <span className="hidden w-24 lg:block"><Bar percent={cohort.expected ? (cohort.collected / cohort.expected) * 100 : 0} /></span>
                      <span className="tabular-nums text-muted-foreground"><span className="text-foreground">{naira(cohort.collected)}</span> of {naira(cohort.expected)}</span>
                    </span>
                  </TD>
                  <TD label="Attendance" align="right">
                    <span className={cn("tabular-nums", cohort.attendance === null ? "text-muted-foreground" : cohort.attendance < 75 && "font-medium text-danger")}>
                      {cohort.attendance === null ? "Not started" : `${cohort.attendance}%`}
                    </span>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Section>

      <div className="grid gap-10 lg:grid-cols-3">
        <Section title="Learners" action={{ href: "/admin/learners", label: "All learners" }}>
          <Counts items={[["Everyone", data.learners.total], ["New this month", data.learners.newThisMonth], ["Active in the last 30 days", data.learners.activeLast30Days], ["Cohort places", data.learners.cohortPlaces], ["Self-paced places", data.learners.selfPacedPlaces]]} />
        </Section>
        <Section title="Admissions" action={{ href: "/admin/applications", label: "Applications" }}>
          <Counts items={[["Applications, all time", data.admissions.total], ["Offered, not yet paid", data.admissions.offered], ["Enrolled", data.admissions.enrolled], ["On the waiting list", data.admissions.waitlisted], ["Offers that expired", data.admissions.expired]]} />
        </Section>
        <Section title="Renewals and certificates" action={{ href: "/admin/certificates", label: "Certificates" }}>
          <Counts items={[["Access ending in 30 days", data.renewals.endingWithin30Days], ["Renewals, last 30 days", data.renewals.paidLast30Days], ["Paid for renewals", naira(data.renewals.paidAmountLast30Days)], ["Certificates issued", data.certificates.total], ["Certificates this month", data.certificates.thisMonth]]} />
        </Section>
      </div>

      <Section title="Payments report">
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-md text-sm text-muted-foreground">Every successful payment between two dates, with the learner, reference and amount. Opens in Excel or Google Sheets.</p>
          <div className="flex flex-wrap items-end gap-3">
            <Field label="From" htmlFor="report-from"><Input id="report-from" type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></Field>
            <Field label="To" htmlFor="report-to"><Input id="report-to" type="date" value={to} onChange={(event) => setTo(event.target.value)} /></Field>
            <Button variant="outline" icon={<Download />} loading={downloading} disabled={!from || !to || from > to} onClick={download}>Download CSV</Button>
          </div>
        </div>
      </Section>
    </div>
  );
}

function Figure({ label, value, detail, danger = false }: { label: string; value: string; detail?: string; danger?: boolean }) {
  return (
    <div className="px-5 py-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={cn("mt-1 text-lg font-semibold tabular-nums", danger ? "text-danger" : "text-foreground")}>
        {value}
        {detail && <span className="ml-2 text-sm font-normal text-muted-foreground">{detail}</span>}
      </dd>
    </div>
  );
}

function Counts({ items }: { items: [string, number | string][] }) {
  return (
    <dl className="divide-y divide-border border-y border-border text-sm">
      {items.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-3 py-2.5">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="font-medium tabular-nums text-foreground">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
