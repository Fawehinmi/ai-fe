"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, ButtonLink, Card, ErrorState, PageLoader } from "@/components/ui";
import { Bar, Section } from "@/components/dashboards/Section";
import { ACTIVITY_KIND_LABELS, type ActivityKind } from "@/lib/api/activities";
import { dateShort, getLearnerHome, naira, whenShort, type LearnerHome } from "@/lib/api/dashboards";

function greeting(): string {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Africa/Lagos" }).format(new Date()));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

export default function LearnerHomePage() {
  const [home, setHome] = useState<LearnerHome | null>(null);
  const [failed, setFailed] = useState(false);
  const load = () => getLearnerHome().then((data) => { setHome(data); setFailed(false); }).catch(() => setFailed(true));
  useEffect(() => { load(); }, []);

  if (failed) return <Card><ErrorState title="Your home page didn't load" onRetry={load} /></Card>;
  if (!home) return <PageLoader />;

  const isNew = home.counts.courses === 0 && home.programmes.length === 0;
  const nextClass = home.upcomingClasses[0];
  const joinable = nextClass && nextClass.meetingUrl && new Date(nextClass.startsAt).getTime() - Date.now() < 30 * 60 * 1000;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{greeting()}{home.firstName ? `, ${home.firstName}` : ""}</h1>
        {!isNew && (
          <p className="mt-1 text-muted-foreground">
            {home.dueSoon.length ? `${home.dueSoon.length} thing${home.dueSoon.length === 1 ? "" : "s"} due in the next two weeks.` : "Nothing due in the next two weeks."}
          </p>
        )}
      </header>

      {isNew ? (
        <Card>
          <p className="text-lg font-semibold text-foreground">Where would you like to start?</p>
          <p className="mt-1 text-muted-foreground">Try a free course to see how lessons work, or look at the programmes that take you from beginner to building real projects.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href="/short-courses">Browse short courses</ButtonLink>
            <ButtonLink href="/programmes" variant="secondary">See programmes</ButtonLink>
          </div>
        </Card>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-10">
            {home.dueSoon.length > 0 && (
              <Section title="Due soon" action={{ href: "/grades", label: "All grades" }}>
                <ul className="divide-y divide-border rounded-md border border-border bg-surface">
                  {home.dueSoon.map((item) => (
                    <li key={item.id}>
                      <Link href={item.source === "activity" ? `/activities/${item.id}` : `/learn/${item.courseId}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-muted">
                        <span className="min-w-0">
                          <span className="block font-medium text-foreground">{item.title}</span>
                          <span className="block text-xs text-muted-foreground">{ACTIVITY_KIND_LABELS[item.kind as ActivityKind] ?? "Activity"}, {item.courseTitle}</span>
                        </span>
                        <span className="text-sm font-medium text-warning">Due {whenShort(item.dueAt)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {home.continueLearning.length > 0 && (
              <Section title="Continue learning" action={{ href: "/courses", label: "All courses" }}>
                <ul className="divide-y divide-border rounded-md border border-border bg-surface">
                  {home.continueLearning.map((course) => (
                    <li key={course.courseId} className="space-y-2 px-4 py-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="font-medium text-foreground">{course.title}</p>
                        <span className="text-sm tabular-nums text-muted-foreground">{course.progress}%</span>
                      </div>
                      <Bar percent={course.progress} />
                      <Link href={`/learn/${course.courseId}${course.nextLesson ? `?lesson=${course.nextLesson._id}` : ""}`} className="inline-block text-sm font-medium text-primary hover:underline">
                        {course.nextLesson ? `Continue: ${course.nextLesson.title}` : "Review the course"}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {home.recentGrades.length > 0 && (
              <Section title="Recent grades" action={{ href: "/grades", label: "All grades" }}>
                <ul className="divide-y divide-border rounded-md border border-border bg-surface">
                  {home.recentGrades.map((grade, index) => (
                    <li key={index}>
                      <Link href={`/activities/${grade.activityId}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted">
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-foreground">{grade.title}</span>
                          <span className="block text-xs text-muted-foreground">{grade.courseTitle}</span>
                        </span>
                        <span className={`text-sm font-semibold tabular-nums ${grade.passed ? "text-foreground" : "text-danger"}`}>{grade.percent}%</span>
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
                <div className="rounded-md border border-border bg-surface p-4">
                  <p className="font-medium text-foreground">{nextClass.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{whenShort(nextClass.startsAt)}</p>
                  {joinable ? <ButtonLink href={nextClass.meetingUrl} target="_blank" rel="noreferrer" className="mt-3" size="sm">Join the class</ButtonLink> : null}
                </div>
              </Section>
            )}

            {home.programmes.length > 0 && (
              <Section title="Your programmes" action={{ href: "/my-programmes", label: "Details" }}>
                <ul className="space-y-3">
                  {home.programmes.map((place) => (
                    <li key={place._id} className="rounded-md border border-border bg-surface p-4 text-sm">
                      <p className="font-medium text-foreground">{place.title}</p>
                      <p className="text-muted-foreground">{place.cohortName ? `${place.cohortName} cohort` : "Self-paced"}</p>
                      {place.nextPayment && (
                        <p className={`mt-2 ${new Date(place.nextPayment.dueDate) < new Date() ? "text-danger" : "text-foreground"}`}>
                          Part {place.nextPayment.number} of {place.nextPayment.of}, {naira(place.nextPayment.amount)}, due {dateShort(place.nextPayment.dueDate)}
                        </p>
                      )}
                      {place.accessExpiresAt && <p className="mt-1 text-xs text-muted-foreground">Access until {dateShort(place.accessExpiresAt)}</p>}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {home.announcements.length > 0 && (
              <Section title="Announcements" action={{ href: "/announcements", label: "All" }}>
                <ul className="divide-y divide-border rounded-md border border-border bg-surface">
                  {home.announcements.map((item) => (
                    <li key={item._id}>
                      <Link href={`/announcements/${item._id}`} className="block px-4 py-3 hover:bg-muted">
                        <span className="block text-xs text-muted-foreground">{item.audienceLabel}</span>
                        <span className="block text-sm font-medium text-foreground">{item.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {(home.certificates.length > 0 || home.attendance.some((item) => item.rate !== null)) && (
              <Section title="Achievements" action={home.certificates.length ? { href: "/certificates", label: "Certificates" } : undefined}>
                <div className="space-y-3 rounded-md border border-border bg-surface p-4 text-sm">
                  {home.certificates.map((certificate) => (
                    <Link key={certificate.code} href={`/verify/${certificate.code}`} className="block text-foreground hover:text-primary">
                      {certificate.title} <Badge className="ml-1">Certificate</Badge>
                    </Link>
                  ))}
                  {home.attendance.filter((item) => item.rate !== null).map((item) => (
                    <div key={item.cohortId} className="space-y-1">
                      <p className="text-foreground">{item.rate}% attendance, {item.cohortName}</p>
                      <Bar percent={item.rate ?? 0} tone={(item.rate ?? 0) < 75 ? "danger" : "success"} />
                    </div>
                  ))}
                </div>
              </Section>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
