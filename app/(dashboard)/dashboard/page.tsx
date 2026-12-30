"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ButtonLink, Card, ErrorState, PageLoader, Panel } from "@/components/ui";
import { Flag } from "@/components/ui/icons";
import { Bar, Section } from "@/components/dashboards/Section";
import { ACTIVITY_KIND_LABELS, type ActivityKind } from "@/lib/api/activities";
import { dateShort, getLearnerHome, naira, whenShort, type LearnerHome } from "@/lib/api/dashboards";
import { cn } from "@/lib/utils";

const SOON_MS = 48 * 60 * 60 * 1000;
const list = "divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface";
const row = "flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted focus-visible:-outline-offset-2";

type CourseInProgress = LearnerHome["continueLearning"][number];

const lessonHref = (course: CourseInProgress) => `/learn/${course.courseId}${course.nextLesson ? `?lesson=${course.nextLesson._id}` : ""}`;

/** The next lesson to open, with progress drawn as a path to the end of the course. */
function NextLesson({ course }: { course: CourseInProgress }) {
  const percent = Math.max(0, Math.min(100, Math.round(course.progress)));

  return (
    <Panel aria-label="Next lesson">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-panel-muted">{course.title}</p>
          <h2 className="mt-1 text-xl font-semibold">{course.nextLesson ? course.nextLesson.title : "You've finished every lesson"}</h2>
        </div>
        <Link
          href={lessonHref(course)}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-md bg-white px-5 text-sm font-medium text-[#17307f] transition-colors hover:bg-panel-muted focus-visible:outline-white"
        >
          {course.nextLesson ? "Continue lesson" : "Review the course"}
        </Link>
      </div>

      <div className="mt-8 flex items-center" role="img" aria-label={`${percent}% of the course complete`}>
        <div className="relative h-6 flex-1">
          <span className="absolute inset-x-0 top-[11px] h-0.5 bg-panel-muted/40" />
          <span className="absolute left-0 top-[11px] h-0.5 bg-white" style={{ width: `${percent}%` }} />
          <span className="absolute left-0 top-[7px] size-2.5 rounded-full bg-white" />
          {percent < 100 && (
            <span className="absolute top-0 grid size-6 -translate-x-1/2 place-items-center rounded-full border-2 border-white bg-panel" style={{ left: `clamp(12px, ${percent}%, calc(100% - 20px))` }}>
              <span className="size-2.5 rounded-full bg-margin-line" />
            </span>
          )}
        </div>
        <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2", percent === 100 ? "border-white bg-white text-[#17307f]" : "border-panel-muted text-panel-muted")}>
          <Flag className="size-3" strokeWidth={2} />
        </span>
      </div>
      <p className="mt-2 text-sm tabular-nums text-panel-muted">{percent}% complete</p>
    </Panel>
  );
}

export default function LearnerHomePage() {
  const [home, setHome] = useState<LearnerHome | null>(null);
  const [failed, setFailed] = useState(false);
  const [loadedAt, setLoadedAt] = useState(0);
  const load = () => getLearnerHome().then((data) => { setHome(data); setLoadedAt(Date.now()); setFailed(false); }).catch(() => setFailed(true));
  useEffect(() => { load(); }, []);

  if (failed) return <Card><ErrorState title="Your dashboard didn't load" onRetry={load} /></Card>;
  if (!home) return <PageLoader />;

  const isNew = home.counts.courses === 0 && home.programmes.length === 0;
  const nextClass = home.upcomingClasses[0];
  const joinable = nextClass && nextClass.meetingUrl && new Date(nextClass.startsAt).getTime() - loadedAt < 30 * 60 * 1000;
  const [current, ...otherCourses] = home.continueLearning;
  const attendance = home.attendance.filter((item) => item.rate !== null);
  const due = home.dueSoon.length;

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
        {!isNew && (
          <p className="mt-1 text-muted-foreground">
            {due ? `${due} ${due === 1 ? "thing" : "things"} due in the next two weeks` : "Nothing due in the next two weeks"}
          </p>
        )}
      </header>

      {isNew ? (
        <section className="ruled rounded-xl bg-panel py-8 pl-9 pr-5 text-panel-foreground sm:py-10 sm:pl-12 sm:pr-10">
          <h2 className="text-xl font-semibold">Where would you like to start?</h2>
          <p className="mt-2 max-w-xl text-panel-muted">Try a free course to see how lessons work, or look at the programmes that take you from beginner to building real projects.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/short-courses" className="inline-flex h-11 items-center rounded-md bg-white px-5 text-sm font-medium text-[#17307f] transition-colors hover:bg-panel-muted focus-visible:outline-white">
              Browse short courses
            </Link>
            <Link href="/programmes" className="inline-flex h-11 items-center rounded-md border border-panel-muted/50 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-white">
              See programmes
            </Link>
          </div>
        </section>
      ) : (
        <>
          {current && <NextLesson course={current} />}

          <div className={cn("grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]", current && "mt-8")}>
            <div className="space-y-8">
              {due > 0 && (
                <Section title="Due soon" action={{ href: "/grades", label: "All grades" }}>
                  <ul className={list}>
                    {home.dueSoon.map((item) => (
                      <li key={item.id}>
                        <Link href={item.source === "activity" ? `/activities/${item.id}` : `/learn/${item.courseId}`} className={cn(row, "flex-wrap gap-y-1")}>
                          <span className="min-w-0">
                            <span className="block font-medium text-foreground">{item.title}</span>
                            <span className="block text-sm text-muted-foreground">{ACTIVITY_KIND_LABELS[item.kind as ActivityKind] ?? "Activity"}, {item.courseTitle}</span>
                          </span>
                          <span className={cn("text-sm tabular-nums", new Date(item.dueAt).getTime() - loadedAt < SOON_MS ? "font-medium text-warning" : "text-muted-foreground")}>
                            {whenShort(item.dueAt)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {otherCourses.length > 0 && (
                <Section title="Other courses" action={{ href: "/courses", label: "All courses" }}>
                  <ul className={list}>
                    {otherCourses.map((course) => (
                      <li key={course.courseId}>
                        <Link href={lessonHref(course)} className={row}>
                          <span className="min-w-0">
                            <span className="block font-medium text-foreground">{course.title}</span>
                            <span className="block text-sm text-muted-foreground">{course.nextLesson ? `Next: ${course.nextLesson.title}` : "All lessons finished"}</span>
                          </span>
                          <span className="flex w-24 shrink-0 items-center gap-3 sm:w-36">
                            <Bar percent={course.progress} />
                            <span className="w-10 text-right text-sm tabular-nums text-muted-foreground">{Math.round(course.progress)}%</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {home.recentGrades.length > 0 && (
                <Section title="Recent grades" action={{ href: "/grades", label: "All grades" }}>
                  <ul className={list}>
                    {home.recentGrades.map((grade, index) => (
                      <li key={index}>
                        <Link href={`/activities/${grade.activityId}`} className={row}>
                          <span className="min-w-0">
                            <span className="block font-medium text-foreground">{grade.title}</span>
                            <span className="block text-sm text-muted-foreground">{grade.courseTitle}</span>
                          </span>
                          <span className={cn("shrink-0 text-sm font-medium tabular-nums", grade.passed ? "text-foreground" : "text-danger")}>
                            {grade.percent}%{!grade.passed && ", not passed"}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}
            </div>

            <aside className="space-y-8">
              {nextClass && (
                <Section title="Next class" action={{ href: "/schedule", label: "Schedule" }}>
                  <Card padding="sm">
                    <p className="font-medium text-foreground">{nextClass.title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{whenShort(nextClass.startsAt)}</p>
                    {joinable ? <ButtonLink href={nextClass.meetingUrl} target="_blank" rel="noreferrer" className="mt-4">Join the class</ButtonLink> : null}
                  </Card>
                </Section>
              )}

              {home.programmes.length > 0 && (
                <Section title="Your programmes" action={{ href: "/my-programmes", label: "Details" }}>
                  <ul className={list}>
                    {home.programmes.map((place) => {
                      const payment = place.nextPayment;
                      const overdue = payment ? new Date(payment.dueDate) .getTime() < loadedAt : false;
                      return (
                        <li key={place._id} className="p-4 text-sm">
                          <p className="text-base font-medium text-foreground">{place.title}</p>
                          <p className="text-muted-foreground">{place.cohortName ? `${place.cohortName} cohort` : "Self-paced"}</p>
                          {payment && (
                            <div className="mt-4">
                              <p className="text-xl font-semibold tabular-nums text-foreground">{naira(payment.amount)}</p>
                              <p className={overdue ? "text-danger" : "text-muted-foreground"}>
                                Part {payment.number} of {payment.of}, {overdue ? "was due" : "due"} {dateShort(payment.dueDate)}
                              </p>
                            </div>
                          )}
                          {place.accessExpiresAt && <p className="mt-3 text-muted-foreground">Access until {dateShort(place.accessExpiresAt)}</p>}
                        </li>
                      );
                    })}
                  </ul>
                </Section>
              )}

              {home.announcements.length > 0 && (
                <Section title="Announcements" action={{ href: "/announcements", label: "All" }}>
                  <ul className={list}>
                    {home.announcements.map((item) => (
                      <li key={item._id}>
                        <Link href={`/announcements/${item._id}`} className="block px-4 py-3 transition-colors hover:bg-muted focus-visible:-outline-offset-2">
                          <span className="block font-medium text-foreground">{item.title}</span>
                          <span className="block text-sm text-muted-foreground">{item.audienceLabel}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {(home.certificates.length > 0 || attendance.length > 0) && (
                <Section title="Achievements" action={home.certificates.length ? { href: "/certificates", label: "Certificates" } : undefined}>
                  <ul className={list}>
                    {home.certificates.map((certificate) => (
                      <li key={certificate.code}>
                        <Link href={`/verify/${certificate.code}`} className="block px-4 py-3 transition-colors hover:bg-muted focus-visible:-outline-offset-2">
                          <span className="block font-medium text-foreground">{certificate.title}</span>
                          <span className="block text-sm text-muted-foreground">Certificate, {dateShort(certificate.issuedAt)}</span>
                        </Link>
                      </li>
                    ))}
                    {attendance.map((item) => (
                      <li key={item.cohortId} className="space-y-2 px-4 py-3 text-sm">
                        <p className="flex justify-between gap-3">
                          <span className="text-foreground">Attendance, {item.cohortName}</span>
                          <span className="tabular-nums text-muted-foreground">{item.rate}%</span>
                        </p>
                        <Bar percent={item.rate ?? 0} tone={(item.rate ?? 0) < 75 ? "danger" : "success"} />
                      </li>
                    ))}
                  </ul>
                </Section>
              )}
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
