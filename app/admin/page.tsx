"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge, ButtonLink, Card, CardHeader, ErrorState, PageHeader, PageLoader, Stat } from "@/components/ui";
import { BarChart, BookOpen, ChevronRight, Plus, Target, Wallet } from "@/components/ui/icons";
import { getCourses, type Course } from "@/lib/api/courses";
import { getLevels, type LearnerLevel } from "@/lib/api/learner-levels";
import { getAllPayments, type AdminPayment } from "@/lib/api/payments";
import { getSkills, type Skill } from "@/lib/api/skills";
import { formatDate, formatMoney, plural, refField } from "@/lib/utils";

interface OverviewData {
  courses: Course[];
  skills: Skill[];
  levels: LearnerLevel[];
  payments: AdminPayment[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const [courses, skills, levels, payments] = await Promise.all([
        getCourses(),
        getSkills(),
        getLevels(),
        getAllPayments().catch(() => [] as AdminPayment[]),
      ]);
      setData({ courses, skills, levels, payments });
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function retry() {
    setFailed(false);
    setData(null);
    load();
  }

  if (failed) return <ErrorState title="The overview didn't load" onRetry={retry} />;
  if (!data) return <PageLoader />;

  const published = data.courses.filter((course) => course.isPublished).length;
  const drafts = data.courses.filter((course) => !course.isPublished);
  const activeLevels = data.levels.filter((level) => level.isActive).length;
  const successful = data.payments.filter((payment) => payment.status === "success");
  const revenue = successful.reduce((sum, payment) => sum + payment.amount, 0);
  const recentPayments = [...data.payments]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <>
      <PageHeader
        title="Overview"
        description="Your catalog and revenue at a glance."
        actions={
          <ButtonLink href="/admin/courses?new=1" icon={<Plus />}>
            New course
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Published courses" value={published} hint={`${data.courses.length} in total`} icon={<BookOpen />} />
        <Stat label="Skills" value={data.skills.length} icon={<Target />} />
        <Stat label="Active levels" value={activeLevels} hint={`${data.levels.length} in total`} icon={<BarChart />} />
        <Stat label="Revenue" value={formatMoney(revenue)} hint={plural(successful.length, "successful payment")} icon={<Wallet />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Drafts"
            description="Courses learners can't see yet."
            action={
              <ButtonLink href="/admin/courses" variant="ghost" size="sm">
                All courses
              </ButtonLink>
            }
          />
          {drafts.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Every course is published.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {drafts.slice(0, 5).map((course) => (
                <li key={course._id}>
                  <Link href={`/admin/courses/${course._id}`} className="group flex items-center justify-between gap-3 rounded-md py-3 text-sm">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-foreground group-hover:text-primary">{course.title}</span>
                      <span className="block truncate text-muted-foreground">{refField(course.levelId, "name") ?? "No level"}</span>
                    </span>
                    <ChevronRight className="text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Recent payments"
            action={
              <ButtonLink href="/admin/payments" variant="ghost" size="sm">
                All payments
              </ButtonLink>
            }
          />
          {recentPayments.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No payments yet. They appear here when learners buy a course.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {recentPayments.map((payment) => (
                <li key={payment._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-foreground">{refField(payment.courseId, "title") ?? "Course"}</span>
                    <span className="block truncate text-muted-foreground">{refField(payment.userId, "email") ?? "Unknown learner"}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-semibold tabular-nums text-foreground">{formatMoney(payment.amount)}</span>
                    {payment.status === "success" ? (
                      <span className="text-xs text-muted-foreground">{formatDate(payment.paidAt ?? payment.createdAt)}</span>
                    ) : payment.status === "pending" ? (
                      <Badge dot>Pending</Badge>
                    ) : (
                      <Badge tone="danger" dot>
                        Failed
                      </Badge>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
