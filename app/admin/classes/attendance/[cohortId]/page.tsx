"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Badge, Card, EmptyState, ErrorState, PageHeader, PageLoader, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { getCohortAttendance, type CohortAttendance } from "@/lib/api/class-sessions";
import { cn } from "@/lib/utils";

const WATCH_BELOW = 75;

export default function CohortAttendancePage() {
  const { cohortId } = useParams<{ cohortId: string }>();
  const [data, setData] = useState<CohortAttendance | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await getCohortAttendance(cohortId));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [cohortId]);

  useEffect(() => {
    load();
  }, [load]);

  const back = (
    <Link href="/admin/classes" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Classes
    </Link>
  );

  if (failed) {
    return (
      <>
        {back}
        <Card>
          <ErrorState title="Attendance didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!data) {
    return (
      <>
        {back}
        <PageLoader />
      </>
    );
  }

  const watching = data.learners.filter((learner) => learner.rate !== null && learner.rate < WATCH_BELOW).length;

  return (
    <>
      {back}
      <PageHeader
        title={`Attendance, ${data.cohort.name}`}
        description={`${data.sessionsHeld} class${data.sessionsHeld === 1 ? "" : "es"} held so far. Late counts as attended; excused classes don't count against anyone.`}
      />

      {watching > 0 && (
        <p className="mb-4 text-sm text-danger">
          {watching} learner{watching === 1 ? " is" : "s are"} below {WATCH_BELOW}%.
        </p>
      )}

      {data.learners.length === 0 ? (
        <Card>
          <EmptyState title="No learners yet" description="Learners appear here once they've paid for their place." />
        </Card>
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>Learner</TH>
              <TH>Attendance</TH>
              <TH align="right">Present</TH>
              <TH align="right">Late</TH>
              <TH align="right">Absent</TH>
              <TH align="right">Excused</TH>
              <TH align="right">Not marked</TH>
            </tr>
          </THead>
          <TBody>
            {data.learners.map((learner) => (
              <TR key={learner.userId}>
                <TD label="Learner">
                  <span className="block font-medium text-foreground">{learner.name}</span>
                  <span className="block text-xs text-muted-foreground">{learner.studentId ?? learner.email}</span>
                </TD>
                <TD label="Attendance">
                  {learner.rate === null ? (
                    <span className="text-muted-foreground">No classes yet</span>
                  ) : (
                    <span className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 md:justify-start">
                      <span className="h-1.5 w-24 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                        <span
                          className={cn("block h-full", learner.rate < WATCH_BELOW ? "bg-danger" : "bg-success")}
                          style={{ width: `${learner.rate}%` }}
                        />
                      </span>
                      <span className="tabular-nums text-foreground">{learner.rate}%</span>
                      {learner.rate < WATCH_BELOW && <Badge tone="danger">Needs attention</Badge>}
                    </span>
                  )}
                </TD>
                <TD label="Present" align="right">
                  <span className="tabular-nums">{learner.present}</span>
                </TD>
                <TD label="Late" align="right">
                  <span className="tabular-nums">{learner.late}</span>
                </TD>
                <TD label="Absent" align="right">
                  <span className="tabular-nums">{learner.absent}</span>
                </TD>
                <TD label="Excused" align="right">
                  <span className="tabular-nums">{learner.excused}</span>
                </TD>
                <TD label="Not marked" align="right">
                  <span className="tabular-nums text-muted-foreground">{learner.unmarked}</span>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </>
  );
}
