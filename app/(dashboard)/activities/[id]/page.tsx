"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Badge, Card, ErrorState, PageLoader } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { QuestionActivity } from "@/components/learn/activity/QuestionActivity";
import { SubmissionActivity } from "@/components/learn/activity/SubmissionActivity";
import { ACTIVITY_KIND_LABELS, CATEGORY_LABELS, isQuestionActivity } from "@/lib/api/activities";
import { getActivityDetail, type ActivityDetail } from "@/lib/api/learner-activities";

export default function ActivityPage() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<ActivityDetail | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setDetail(await getActivityDetail(id));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <Card>
        <ErrorState title="This activity didn't load" description="It may not be published yet, or you may not be enrolled in its course." onRetry={load} />
      </Card>
    );
  }
  if (!detail) return <PageLoader />;

  const { activity } = detail;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href={`/learn/${activity.courseId}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" />
        Back to the course
      </Link>
      <header className="mb-8">
        <p className="text-sm text-muted-foreground">
          {ACTIVITY_KIND_LABELS[activity.kind]}, counts towards {CATEGORY_LABELS[activity.category].toLowerCase()}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{activity.title}</h1>
        {activity.isRequired && <Badge className="mt-3">Required to pass the course</Badge>}
      </header>

      {isQuestionActivity(activity.kind) ? <QuestionActivity detail={detail} /> : <SubmissionActivity activity={activity} />}
    </div>
  );
}
