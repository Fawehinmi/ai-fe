"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Card, ErrorState, Input, PageHeader, PageLoader, Stat, useErrorDialog } from "@/components/ui";
import { Bar, Section } from "@/components/dashboards/Section";
import { dateShort, getOverview, getPaymentsReport, naira, type Overview } from "@/lib/api/dashboards";

function change(now: number, before: number): string {
  if (!before) return now ? "New this month" : "No payments yet";
  const percent = Math.round(((now - before) / before) * 100);
  return `${percent >= 0 ? "Up" : "Down"} ${Math.abs(percent)}% on last month`;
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

  return (
    <div className="space-y-10">
      <PageHeader title="Overview" description="How AI-BBI is doing: money, learners, admissions and what needs attention." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Revenue this month" value={naira(data.revenue.thisMonth)} hint={change(data.revenue.thisMonth, data.revenue.lastMonth)} />
        <Stat label="Revenue this year" value={naira(data.revenue.thisYear)} />
        <Link href="/admin/learners"><Stat label="Still owed" value={naira(data.owed.outstanding)} hint={data.owed.overdue ? `${naira(data.owed.overdue)} overdue, from ${data.owed.overdueLearners} learner${data.owed.overdueLearners === 1 ? "" : "s"}` : "Nothing overdue"} tone={data.owed.overdue ? "danger" : undefined} /></Link>
        <Stat label="Learners" value={data.learners.total} hint={`${data.learners.newThisMonth} new this month, ${data.learners.activeLast30Days} active in the last 30 days`} />
      </div>

      <Section title="Revenue, last six months">
        <div className="rounded-md border border-border bg-surface p-5">
          <div className="flex h-48 items-end gap-3" role="img" aria-label={data.revenue.months.map((month) => `${month.month}: ${naira(month.course + month.programme)}`).join(", ")}>
            {data.revenue.months.map((month) => (
              <div key={month.month} className="flex h-full flex-1 flex-col justify-end">
                <div className="w-full bg-primary" style={{ height: `${(month.programme / peak) * 100}%` }} />
                <div className="w-full bg-primary/40" style={{ height: `${(month.course / peak) * 100}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-3">
            {data.revenue.months.map((month) => (
              <div key={month.month} className="flex-1 text-center">
                <p className="text-xs text-muted-foreground">{month.month}</p>
                <p className="text-xs font-medium tabular-nums text-foreground">{naira(month.course + month.programme)}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 flex gap-5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="size-2.5 bg-primary" /> Programmes</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 bg-primary/40" /> Short courses</span>
          </p>
        </div>
      </Section>

      <div className="grid gap-10 xl:grid-cols-3">
        <Section title="Needs attention">
          <ul className="divide-y divide-border rounded-md border border-border bg-surface text-sm">
            {[
              { href: "/admin/applications", label: "Applications waiting for a decision", value: data.admissions.awaitingDecision },
              { href: "/admin/enquiries", label: "New enquiries", value: data.attention.newEnquiries },
              { href: "/admin/marking", label: "Work waiting to be marked", value: data.attention.markingBacklog },
              { href: "/admin/reports", label: "Reported posts", value: data.attention.openReports },
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="flex justify-between gap-3 px-4 py-3 hover:bg-muted">
                  <span className="text-foreground">{item.label}</span>
                  <span className={`font-semibold tabular-nums ${item.value ? "text-danger" : "text-muted-foreground"}`}>{item.value}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Admissions" action={{ href: "/admin/applications", label: "Applications" }}>
          <dl className="space-y-2 rounded-md border border-border bg-surface p-4 text-sm">
            {[["Applications, all time", data.admissions.total], ["Offered, not yet paid", data.admissions.offered], ["Enrolled", data.admissions.enrolled], ["On the waiting list", data.admissions.waitlisted], ["Offers that expired", data.admissions.expired]].map(([label, value]) => (
              <div key={label as string} className="flex justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="font-medium tabular-nums text-foreground">{value}</dd></div>
            ))}
          </dl>
        </Section>

        <Section title="Places, renewals and certificates">
          <dl className="space-y-2 rounded-md border border-border bg-surface p-4 text-sm">
            {[["Cohort places", data.learners.cohortPlaces], ["Self-paced places", data.learners.selfPacedPlaces], ["Self-paced access ending in 30 days", data.renewals.endingWithin30Days], ["Renewals in the last 30 days", `${data.renewals.paidLast30Days}, ${naira(data.renewals.paidAmountLast30Days)}`], ["Certificates issued", `${data.certificates.total}, ${data.certificates.thisMonth} this month`]].map(([label, value]) => (
              <div key={label as string} className="flex justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="font-medium tabular-nums text-foreground">{value}</dd></div>
            ))}
          </dl>
        </Section>
      </div>

      <Section title="Cohorts" action={{ href: "/admin/cohorts", label: "All cohorts" }}>
        {data.cohorts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No cohort is open or running.</p>
        ) : (
          <div className="overflow-x-auto rounded-md border border-border bg-surface">
            <table className="w-full min-w-[44rem] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-2.5 font-medium">Cohort</th>
                  <th className="px-4 py-2.5 text-right font-medium">Places</th>
                  <th className="px-4 py-2.5 font-medium">Fees collected</th>
                  <th className="px-4 py-2.5 text-right font-medium">Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.cohorts.map((cohort) => (
                  <tr key={cohort._id}>
                    <td className="px-4 py-3"><span className="block font-medium text-foreground">{cohort.name}</span><span className="block text-xs text-muted-foreground">{cohort.programme}, {cohort.status === "running" ? "running" : `starts ${dateShort(cohort.startDate)}`}</span></td>
                    <td className="px-4 py-3 text-right tabular-nums">{cohort.places}{cohort.capacity ? ` of ${cohort.capacity}` : ""}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-24"><Bar percent={cohort.expected ? (cohort.collected / cohort.expected) * 100 : 0} tone="success" /></span>
                        <span className="tabular-nums text-muted-foreground">{naira(cohort.collected)} of {naira(cohort.expected)}</span>
                      </div>
                    </td>
                    <td className={`px-4 py-3 text-right tabular-nums ${cohort.attendance !== null && cohort.attendance < 75 ? "text-danger" : ""}`}>{cohort.attendance === null ? "" : `${cohort.attendance}%`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section title="Payments report">
        <div className="flex flex-wrap items-end gap-3 rounded-md border border-border bg-surface p-4">
          <label className="text-sm"><span className="mb-1 block text-muted-foreground">From</span><Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
          <label className="text-sm"><span className="mb-1 block text-muted-foreground">To</span><Input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
          <Button loading={downloading} disabled={!from || !to || from > to} onClick={download}>Download CSV</Button>
          <p className="w-full text-xs text-muted-foreground">Every successful payment in those dates, with the learner, reference and amount. Opens in Excel or Google Sheets.</p>
        </div>
      </Section>
    </div>
  );
}
