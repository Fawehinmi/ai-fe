"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Card, ErrorState, PageHeader, PageLoader, Stat } from "@/components/ui";
import { Bar, Section } from "@/components/dashboards/Section";
import { getTeaching, whenShort, type TeachingDashboard } from "@/lib/api/dashboards";

const hours = (value: number | null) => (value === null ? "None yet" : value < 48 ? `${value} hours` : `${Math.round(value / 24)} days`);

export default function TeachingPage() {
  const [data, setData] = useState<TeachingDashboard | null>(null);
  const [failed, setFailed] = useState(false);
  const load = () => getTeaching().then((result) => { setData(result); setFailed(false); }).catch(() => setFailed(true));
  useEffect(() => { load(); }, []);

  if (failed) return <Card><ErrorState title="The teaching dashboard didn't load" onRetry={load} /></Card>;
  if (!data) return <PageLoader />;

  return (
    <div className="space-y-10">
      <PageHeader title="Teaching" description="Your courses and cohorts at a glance: what needs you now, and who needs help." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/admin/marking"><Stat label="Waiting to mark" value={data.marking.waiting} hint={data.marking.oldestHours !== null ? `Oldest waiting ${hours(data.marking.oldestHours)}` : "Nothing waiting"} tone={data.marking.waiting ? "danger" : undefined} /></Link>
        <Stat label="Average time to mark" value={hours(data.marking.averageTurnaroundHours)} hint="Over the last 30 days" />
        <Link href="/admin/discussions"><Stat label="Unanswered questions" value={data.discussions.unanswered} /></Link>
        <Link href="/admin/reports"><Stat label="Open reports" value={data.discussions.openReports} tone={data.discussions.openReports ? "danger" : undefined} /></Link>
      </div>

      <div className="grid gap-10 xl:grid-cols-2">
        <Section title="Classes this week" action={{ href: "/admin/classes", label: "All classes" }}>
          {data.classes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No classes in the next seven days.</p>
          ) : (
            <ul className="divide-y divide-border rounded-md border border-border bg-surface">
              {data.classes.map((item) => (
                <li key={item._id}>
                  <Link href={`/admin/classes/${item._id}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-muted">
                    <span>
                      <span className="block text-sm font-medium text-foreground">{item.title}</span>
                      <span className="block text-xs text-muted-foreground">{whenShort(item.startsAt)}, {item.cohortName}</span>
                    </span>
                    {item.started && !item.attendanceTaken && <Badge tone="warning">Attendance not taken</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Hardest questions">
          {data.hardestQuestions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Appears once questions have been answered at least three times.</p>
          ) : (
            <ul className="space-y-4">
              {data.hardestQuestions.map((item, index) => (
                <li key={index} className="space-y-1">
                  <p className="text-sm text-foreground">{item.question}</p>
                  <p className="text-xs text-muted-foreground">{item.activityTitle}, {item.correctRate}% correct out of {item.answers} answers</p>
                  <Bar percent={item.correctRate} tone={item.correctRate < 50 ? "danger" : "primary"} />
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <Section title="Learners who may need help">
        {data.atRisk.length === 0 ? (
          <p className="text-sm text-muted-foreground">No one is flagged right now.</p>
        ) : (
          <ul className="divide-y divide-border rounded-md border border-border bg-surface">
            {data.atRisk.map((learner) => (
              <li key={learner.userId} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
                <span>
                  <span className="block font-medium text-foreground">{learner.name}</span>
                  <span className="block text-xs text-muted-foreground">{[learner.studentId, ...learner.courses].filter(Boolean).join(", ")}</span>
                </span>
                <span className="text-sm text-danger">{learner.reasons.join(". ")}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Your courses">
        <div className="overflow-x-auto rounded-md border border-border bg-surface">
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="px-4 py-2.5 font-medium">Course</th>
                <th className="px-4 py-2.5 text-right font-medium">Learners</th>
                <th className="px-4 py-2.5 font-medium">Average progress</th>
                <th className="px-4 py-2.5 text-right font-medium">Average grade</th>
                <th className="px-4 py-2.5 text-right font-medium">At risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.courses.map((course) => (
                <tr key={course._id}>
                  <td className="px-4 py-3"><Link href={`/admin/assessments/${course._id}/gradebook`} className="font-medium text-foreground hover:text-primary">{course.title}</Link>{!course.isPublished && <span className="ml-2 text-xs text-muted-foreground">draft</span>}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{course.learners}</td>
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><span className="w-24"><Bar percent={course.averageProgress} /></span><span className="tabular-nums text-muted-foreground">{course.averageProgress}%</span></div></td>
                  <td className="px-4 py-3 text-right tabular-nums">{course.averageGrade === null ? "" : `${course.averageGrade}%`}</td>
                  <td className={`px-4 py-3 text-right tabular-nums ${course.atRisk ? "text-danger" : "text-muted-foreground"}`}>{course.atRisk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
