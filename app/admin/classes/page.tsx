"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge, Button, ButtonLink, Card, Chip, EmptyState, ErrorState, PageHeader, PageLoader } from "@/components/ui";
import { Plus } from "@/components/ui/icons";
import { Presentation } from "@/components/ui/icons-extra";
import { SelectInput } from "@/components/ui/SelectInput";
import { ClassSessionDialog } from "@/components/admin/ClassSessionDialog";
import {
  dayKey,
  formatDay,
  formatTimeRange,
  listClassSessions,
  listManageableCohorts,
  SESSION_MODE_LABELS,
  sessionCohortName,
  sessionCourseTitle,
  type ClassSession,
  type ManageableCohort,
} from "@/lib/api/class-sessions";
import { cn } from "@/lib/utils";

type Range = "upcoming" | "past";

export default function ClassesPage() {
  const router = useRouter();
  const [range, setRange] = useState<Range>("upcoming");
  const [cohortId, setCohortId] = useState("");
  const [cohorts, setCohorts] = useState<ManageableCohort[] | null>(null);
  const [sessions, setSessions] = useState<ClassSession[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [scheduling, setScheduling] = useState(false);

  useEffect(() => {
    listManageableCohorts()
      .then(setCohorts)
      .catch(() => setCohorts([]));
  }, []);

  const load = useCallback(async () => {
    const now = Date.now();
    try {
      const list = await listClassSessions({
        cohortId: cohortId || undefined,
        from: range === "upcoming" ? new Date(now - 3 * 60 * 60 * 1000).toISOString() : new Date(now - 180 * 24 * 60 * 60 * 1000).toISOString(),
        to: range === "past" ? new Date(now).toISOString() : undefined,
      });
      setSessions(range === "past" ? [...list].reverse() : list);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [cohortId, range]);

  useEffect(() => {
    load();
  }, [load]);

  const days = useMemo(() => {
    const groups = new Map<string, ClassSession[]>();
    for (const session of sessions ?? []) {
      const key = dayKey(session.startsAt);
      groups.set(key, [...(groups.get(key) ?? []), session]);
    }
    return Array.from(groups.entries());
  }, [sessions]);

  const todayKey = dayKey(new Date().toISOString());
  const noCohorts = cohorts !== null && cohorts.length === 0;

  return (
    <>
      <PageHeader
        title="Classes"
        description="Live classes for your cohorts, and attendance."
        actions={
          <>
            {cohortId && (
              <ButtonLink href={`/admin/classes/attendance/${cohortId}`} variant="secondary">
                Attendance
              </ButtonLink>
            )}
            <Button icon={<Plus />} disabled={!cohorts || noCohorts} onClick={() => setScheduling(true)}>
              Schedule a class
            </Button>
          </>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="sm:w-72">
          <SelectInput aria-label="Cohort" value={cohortId} onChange={(event) => setCohortId(event.target.value)}>
            <option value="">All your cohorts</option>
            {(cohorts ?? []).map((cohort) => (
              <option key={cohort._id} value={cohort._id}>
                {cohort.name}
                {typeof cohort.programmeId === "object" ? `, ${cohort.programmeId.title}` : ""}
              </option>
            ))}
          </SelectInput>
        </div>
        <div className="flex gap-2">
          <Chip selected={range === "upcoming"} onClick={() => setRange("upcoming")}>
            Upcoming
          </Chip>
          <Chip selected={range === "past"} onClick={() => setRange("past")}>
            Past
          </Chip>
        </div>
      </div>

      {failed ? (
        <Card>
          <ErrorState title="Classes didn't load" onRetry={load} />
        </Card>
      ) : !sessions ? (
        <PageLoader />
      ) : sessions.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Presentation className="size-5" />}
            title={noCohorts ? "You don't have any cohorts yet" : range === "upcoming" ? "No classes coming up" : "No past classes"}
            description={
              noCohorts
                ? "Classes belong to a cohort. You can schedule them once you teach or coordinate one."
                : range === "upcoming"
                  ? "Schedule the first one for this cohort."
                  : "Classes appear here once they've taken place."
            }
          />
        </Card>
      ) : (
        <ol className="space-y-8">
          {days.map(([key, list]) => (
            <li key={key} className="grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
              <p className={cn("text-sm font-medium sm:pt-4", key === todayKey ? "text-primary" : "text-muted-foreground")}>
                {key === todayKey ? "Today" : formatDay(list[0].startsAt)}
              </p>
              <ul className="divide-y divide-border rounded-md border border-border bg-surface">
                {list.map((session) => {
                  const course = sessionCourseTitle(session);
                  const attended = (session.attendance?.present ?? 0) + (session.attendance?.late ?? 0);
                  const marked = Object.values(session.attendance ?? {}).reduce((sum, count) => sum + (count ?? 0), 0);
                  return (
                    <li key={session._id}>
                      <Link href={`/admin/classes/${session._id}`} className="flex flex-col gap-1 px-4 py-4 transition-colors hover:bg-muted sm:flex-row sm:items-center sm:justify-between">
                        <span className="min-w-0">
                          <span className="block text-sm text-muted-foreground">{formatTimeRange(session.startsAt, session.endsAt)}</span>
                          <span className={cn("block font-medium", session.status === "cancelled" ? "text-muted-foreground line-through" : "text-foreground")}>
                            {session.title}
                          </span>
                          <span className="block text-sm text-muted-foreground">
                            {sessionCohortName(session)}
                            {course ? `, ${course}` : ""}, {SESSION_MODE_LABELS[session.mode]}
                          </span>
                        </span>
                        <span className="shrink-0">
                          {session.status === "cancelled" ? (
                            <Badge tone="danger">Cancelled</Badge>
                          ) : range === "past" ? (
                            <span className="text-sm text-muted-foreground">{marked ? `${attended} attended` : "Register not taken"}</span>
                          ) : null}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      )}

      {scheduling && cohorts && (
        <ClassSessionDialog
          cohorts={cohorts}
          defaultCohortId={cohortId || undefined}
          onClose={() => setScheduling(false)}
          onSaved={(detail) => {
            setScheduling(false);
            router.push(`/admin/classes/${detail._id}`);
          }}
        />
      )}
    </>
  );
}
