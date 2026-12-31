"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, ButtonLink, Card, ErrorState, List, PageHeader, PageLoader, Panel, RowLink, RowText, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { Bar, Section } from "@/components/dashboards/Section";
import { getTeaching, whenShort, type TeachingDashboard } from "@/lib/api/dashboards";
import { cn } from "@/lib/utils";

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
      <PageHeader title="Teaching" className="mb-0" />

      <Panel aria-label="Marking" className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold">
            {data.marking.waiting ? `${data.marking.waiting} piece${data.marking.waiting === 1 ? "" : "s"} of work to mark` : "Nothing to mark"}
          </h2>
          <p className="mt-1 text-panel-muted">
            {[
              data.marking.waiting && data.marking.oldestHours !== null ? `The oldest has waited ${hours(data.marking.oldestHours)}` : "",
              data.marking.averageTurnaroundHours !== null ? `Work took ${hours(data.marking.averageTurnaroundHours)} to mark on average over the last 30 days` : "",
            ]
              .filter(Boolean)
              .join(". ")}
          </p>
          {data.marking.waiting > 0 && (
            <ButtonLink href="/admin/marking" variant="panel" className="mt-5">
              Start marking
            </ButtonLink>
          )}
        </div>
        <ul className="flex gap-10">
          {[
            { href: "/admin/discussions", value: data.discussions.unanswered, label: "unanswered questions", one: "unanswered question" },
            { href: "/admin/reports", value: data.discussions.openReports, label: "reported posts", one: "reported post" },
          ].map((item) => (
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

      <div className="grid gap-10 xl:grid-cols-2">
        <Section title="Classes this week" action={{ href: "/admin/classes", label: "All classes" }}>
          {data.classes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No classes in the next seven days.</p>
          ) : (
            <List>
              {data.classes.map((item) => (
                <li key={item._id}>
                  <RowLink href={`/admin/classes/${item._id}`} className="flex-wrap">
                    <RowText title={item.title} detail={`${whenShort(item.startsAt)}, ${item.cohortName}`} />
                    {item.started && !item.attendanceTaken && <Badge tone="warning">Attendance not taken</Badge>}
                  </RowLink>
                </li>
              ))}
            </List>
          )}
        </Section>

        <Section title="Hardest questions">
          {data.hardestQuestions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Appears once questions have been answered at least three times.</p>
          ) : (
            <ul className="divide-y divide-border border-y border-border">
              {data.hardestQuestions.map((item, index) => (
                <li key={index} className="flex items-start justify-between gap-5 py-3">
                  <RowText title={item.question} detail={`${item.activityTitle}, ${item.answers} answers`} />
                  <span className="w-24 shrink-0 text-right">
                    <span className="mb-2 block text-sm tabular-nums text-foreground">{item.correctRate}% right</span>
                    <Bar percent={item.correctRate} tone={item.correctRate < 50 ? "danger" : "primary"} />
                  </span>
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
          <List>
            {data.atRisk.map((learner) => (
              <li key={learner.userId} className="grid gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] sm:gap-6">
                <RowText title={learner.name} detail={[learner.studentId, ...learner.courses].filter(Boolean).join(", ")} />
                <ul className="space-y-1 text-sm text-foreground">
                  {learner.reasons.map((reason) => (
                    <li key={reason} className="flex gap-2">
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-danger" />
                      {reason}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </List>
        )}
      </Section>

      <Section title="Your courses">
        <Table>
          <THead>
            <tr>
              <TH>Course</TH>
              <TH align="right">Learners</TH>
              <TH>Average progress</TH>
              <TH align="right">Average grade</TH>
              <TH align="right">At risk</TH>
            </tr>
          </THead>
          <TBody>
            {data.courses.map((course) => (
              <TR key={course._id}>
                <TD>
                  <Link href={`/admin/assessments/${course._id}/gradebook`} className="font-medium text-foreground hover:text-primary">{course.title}</Link>
                  {!course.isPublished && <span className="ml-2 text-sm text-muted-foreground">Draft</span>}
                </TD>
                <TD label="Learners" align="right"><span className="tabular-nums">{course.learners}</span></TD>
                <TD label="Average progress">
                  <span className="flex items-center gap-3"><span className="w-24"><Bar percent={course.averageProgress} /></span><span className="tabular-nums text-muted-foreground">{course.averageProgress}%</span></span>
                </TD>
                <TD label="Average grade" align="right"><span className={cn("tabular-nums", course.averageGrade === null && "text-muted-foreground")}>{course.averageGrade === null ? "None yet" : `${course.averageGrade}%`}</span></TD>
                <TD label="At risk" align="right"><span className={cn("tabular-nums", course.atRisk ? "font-medium text-danger" : "text-muted-foreground")}>{course.atRisk}</span></TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Section>
    </div>
  );
}
