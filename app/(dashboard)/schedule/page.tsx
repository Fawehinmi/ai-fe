"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Badge, Button, ButtonLink, Card, EmptyState, ErrorState, Input, PageHeader, PageLoader, Panel, useErrorDialog, type BadgeTone } from "@/components/ui";
import { CalendarDays } from "@/components/ui/icons-extra";
import {
  ATTENDANCE_LABELS,
  checkInToClass,
  dayKey,
  formatDay,
  formatTimeRange,
  getMyAttendance,
  getMySchedule,
  SESSION_MODE_LABELS,
  sessionCohortName,
  sessionCourseTitle,
  type AttendanceStatus,
  type MyAttendance,
  type ScheduleItem,
} from "@/lib/api/class-sessions";
import { cn } from "@/lib/utils";

const HALF_HOUR = 30 * 60 * 1000;

const ATTENDANCE_TONES: Record<AttendanceStatus, BadgeTone> = {
  present: "success",
  late: "neutral",
  absent: "danger",
  excused: "neutral",
};

function isHappening(session: ScheduleItem, now: number): boolean {
  return now >= new Date(session.startsAt).getTime() - HALF_HOUR && now <= new Date(session.endsAt).getTime() + HALF_HOUR;
}

export default function SchedulePage() {
  const [items, setItems] = useState<ScheduleItem[] | null>(null);
  const [attendance, setAttendance] = useState<MyAttendance[]>([]);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    try {
      const [schedule, mine] = await Promise.all([getMySchedule(), getMyAttendance()]);
      setItems(schedule);
      setAttendance(mine);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, [load]);

  const { next, upcoming, past } = useMemo(() => {
    const list = (items ?? []).filter((item) => item.status !== "cancelled" || new Date(item.endsAt).getTime() > now);
    const future = list.filter((item) => new Date(item.endsAt).getTime() + HALF_HOUR >= now);
    const earlier = (items ?? []).filter((item) => new Date(item.endsAt).getTime() + HALF_HOUR < now).reverse();
    const firstLive = future.find((item) => item.status === "scheduled") ?? null;
    return { next: firstLive, upcoming: future.filter((item) => item !== firstLive), past: earlier };
  }, [items, now]);

  const header = <PageHeader title="Schedule" description="Your live classes. Join online, or check in with the code shown in class." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState title="Your schedule didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!items) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  return (
    <>
      {header}

      {items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CalendarDays className="size-5" />}
            title="No classes on your schedule"
            description="Live classes appear here when you're in a cohort. Self-paced programmes and single courses don't have scheduled classes."
            action={<ButtonLink href="/programmes" variant="secondary">See programmes</ButtonLink>}
          />
        </Card>
      ) : (
        <div className="space-y-10">
          {next && <NextClass session={next} now={now} onCheckedIn={load} />}

          {upcoming.length > 0 && (
            <section aria-label="Coming up">
              <h2 className="mb-3 text-base font-semibold text-foreground">Coming up</h2>
              <Agenda sessions={upcoming} now={now} onCheckedIn={load} />
            </section>
          )}

          {past.length > 0 && (
            <section aria-label="Earlier">
              <h2 className="mb-3 text-base font-semibold text-foreground">Earlier</h2>
              <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
                {past.map((session) => (
                  <li key={session._id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className="min-w-0">
                      <span className="block text-sm text-muted-foreground">
                        {formatDay(session.startsAt)}, {formatTimeRange(session.startsAt, session.endsAt)}
                      </span>
                      <span className={cn("block font-medium", session.status === "cancelled" ? "text-muted-foreground line-through" : "text-foreground")}>
                        {session.title}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      {session.recordingUrl && (
                        <a href={session.recordingUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary hover:underline">
                          Recording
                        </a>
                      )}
                      {session.status === "cancelled" ? (
                        <Badge>Cancelled</Badge>
                      ) : session.myAttendance ? (
                        <Badge tone={ATTENDANCE_TONES[session.myAttendance]} dot>
                          {ATTENDANCE_LABELS[session.myAttendance]}
                        </Badge>
                      ) : (
                        <span className="text-sm text-muted-foreground">Not marked</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {attendance.filter((entry) => entry.rate !== null).length > 0 && (
        <ul className="mt-10 space-y-2">
          {attendance
            .filter((entry) => entry.rate !== null)
            .map((entry) => (
              <li key={entry.cohortId} className="flex items-center gap-3 text-sm">
                <span className="h-1.5 w-24 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <span className={cn("block h-full", (entry.rate ?? 0) < 75 ? "bg-danger" : "bg-success")} style={{ width: `${entry.rate}%` }} />
                </span>
                <span className="text-foreground">
                  {entry.rate}% attendance in {entry.cohortName}
                </span>
                <span className="text-muted-foreground">
                  ({entry.present + entry.late} of {entry.sessionsHeld - entry.excused} classes)
                </span>
              </li>
            ))}
        </ul>
      )}
    </>
  );
}

function NextClass({ session, now, onCheckedIn }: { session: ScheduleItem; now: number; onCheckedIn: () => void }) {
  const course = sessionCourseTitle(session);
  const startsAt = new Date(session.startsAt).getTime();
  const joinOpen = now >= startsAt - HALF_HOUR && now <= new Date(session.endsAt).getTime();
  const today = dayKey(session.startsAt) === dayKey(new Date(now).toISOString());

  return (
    <Panel aria-label="Next class">
      <p className="text-sm text-panel-muted">{now >= startsAt ? "Happening now" : today ? "Next class, today" : "Next class"}</p>
      <h2 className="mt-1 text-xl font-semibold">{session.title}</h2>
      <p className="mt-1 text-panel-muted">
        {formatDay(session.startsAt)}, {formatTimeRange(session.startsAt, session.endsAt)}
      </p>
      <p className="mt-1 text-sm text-panel-muted">
        {sessionCohortName(session)}
        {course ? `, ${course}` : ""}, {SESSION_MODE_LABELS[session.mode]}
        {session.venue && session.mode !== "online" ? `, ${session.venue}` : ""}
      </p>
      {session.description && <p className="mt-3 whitespace-pre-line text-sm">{session.description}</p>}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {session.meetingUrl && session.mode !== "physical" && (
          joinOpen ? (
            <ButtonLink variant="panel" size="lg" href={session.meetingUrl} target="_blank" rel="noreferrer">
              Join the class
            </ButtonLink>
          ) : (
            <span className="text-sm text-panel-muted">The Join button appears 30 minutes before the start.</span>
          )
        )}
        {session.materialsUrl && (
          <a href={session.materialsUrl} target="_blank" rel="noreferrer" className="text-sm text-panel-foreground underline underline-offset-4">
            Slides and notes
          </a>
        )}
      </div>

      {isHappening(session, now) && <CheckIn onPanel session={session} onCheckedIn={onCheckedIn} />}
    </Panel>
  );
}

function Agenda({ sessions, now, onCheckedIn }: { sessions: ScheduleItem[]; now: number; onCheckedIn: () => void }) {
  const days = new Map<string, ScheduleItem[]>();
  for (const session of sessions) {
    const key = dayKey(session.startsAt);
    days.set(key, [...(days.get(key) ?? []), session]);
  }
  return (
    <ol className="space-y-6">
      {Array.from(days.entries()).map(([key, list]) => (
        <li key={key} className="grid gap-2 sm:grid-cols-[7rem_minmax(0,1fr)]">
          <p className="text-sm text-muted-foreground sm:pt-3">{formatDay(list[0].startsAt)}</p>
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {list.map((session) => (
              <li key={session._id} className="px-4 py-3">
                <p className="text-sm text-muted-foreground">{formatTimeRange(session.startsAt, session.endsAt)}</p>
                <p className={cn("font-medium", session.status === "cancelled" ? "text-muted-foreground line-through" : "text-foreground")}>
                  {session.title}
                </p>
                <p className="text-sm text-muted-foreground">
                  {SESSION_MODE_LABELS[session.mode]}
                  {session.venue && session.mode !== "online" ? `, ${session.venue}` : ""}
                  {session.status === "cancelled" && session.cancelReason ? `. Cancelled: ${session.cancelReason}` : ""}
                </p>
                {session.status === "scheduled" && isHappening(session, now) && <CheckIn session={session} onCheckedIn={onCheckedIn} />}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

function CheckIn({ session, onCheckedIn, onPanel = false }: { session: ScheduleItem; onCheckedIn: () => void; onPanel?: boolean }) {
  const showError = useErrorDialog();
  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);

  if (session.myAttendance === "present" || session.myAttendance === "late" || session.myAttendance === "excused") {
    return (
      <p className={cn("mt-4 text-sm", onPanel ? "text-panel-foreground" : "text-success")}>
        You&apos;re marked {ATTENDANCE_LABELS[session.myAttendance].toLowerCase()} for this class.
      </p>
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    try {
      const result = await checkInToClass(session._id, code);
      toast.success(result.status === "late" ? "Checked in, marked late" : "Checked in");
      setCode("");
      onCheckedIn();
    } catch (error) {
      showError({ title: "You weren't checked in", error });
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className={cn("mt-5 flex flex-wrap items-end gap-2 border-t pt-4", onPanel ? "border-white/20" : "border-border")}>
      <label className="flex flex-col gap-1.5 text-sm">
        <span className={cn("font-medium", onPanel ? "text-panel-foreground" : "text-foreground")}>Check-in code</span>
        <Input
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          placeholder="4 digits"
          className="w-32 text-center tabular-nums tracking-[0.3em] placeholder:tracking-normal"
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 4))}
        />
      </label>
      <Button type="submit" variant={onPanel ? "panel-outline" : "primary"} loading={sending} disabled={code.length !== 4}>
        Check in
      </Button>
      {session.checkInOpen && <span className={cn("pb-2.5 text-sm", onPanel ? "text-panel-muted" : "text-muted-foreground")}>Check-in is open now.</span>}
    </form>
  );
}
