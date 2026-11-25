"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge, Card, Chip, EmptyState, ErrorState, PageHeader, PageLoader } from "@/components/ui";
import { PenCheck } from "@/components/ui/icons-extra";
import { SelectInput } from "@/components/ui/SelectInput";
import { ACTIVITY_KIND_LABELS } from "@/lib/api/activities";
import { getQueue, rememberQueue, timeAgo, type QueueItem } from "@/lib/api/grading";

type TypeFilter = "" | "submission" | "attempt";

export default function MarkingQueuePage() {
  const [courseId, setCourseId] = useState("");
  const [activityId, setActivityId] = useState("");
  const [type, setType] = useState<TypeFilter>("");
  const [items, setItems] = useState<QueueItem[] | null>(null);
  const [courses, setCourses] = useState<{ _id: string; title: string }[]>([]);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getQueue({ courseId: courseId || undefined, type: type || undefined });
      setItems(data.items);
      setCourses(data.courses);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [courseId, type]);

  useEffect(() => {
    load();
  }, [load]);

  const activities = useMemo(() => {
    const seen = new Map<string, string>();
    for (const item of items ?? []) seen.set(item.activityId, item.activityTitle);
    return Array.from(seen.entries());
  }, [items]);

  const visible = useMemo(() => (items ?? []).filter((item) => !activityId || item.activityId === activityId), [items, activityId]);

  useEffect(() => {
    rememberQueue(visible);
  }, [visible]);

  return (
    <>
      <PageHeader title="Marking" description="Work waiting for you, oldest first. Open an item, then use J and K to move through the queue." />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="lg:w-64">
          <SelectInput
            aria-label="Course"
            value={courseId}
            onChange={(event) => {
              setCourseId(event.target.value);
              setActivityId("");
            }}
          >
            <option value="">All your courses</option>
            {courses.map((course) => (
              <option key={course._id} value={course._id}>
                {course.title}
              </option>
            ))}
          </SelectInput>
        </div>
        <div className="lg:w-64">
          <SelectInput aria-label="Activity" value={activityId} onChange={(event) => setActivityId(event.target.value)}>
            <option value="">All activities</option>
            {activities.map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </SelectInput>
        </div>
        <div className="flex gap-2">
          <Chip selected={type === ""} onClick={() => setType("")}>
            Everything
          </Chip>
          <Chip selected={type === "submission"} onClick={() => setType("submission")}>
            Submissions
          </Chip>
          <Chip selected={type === "attempt"} onClick={() => setType("attempt")}>
            Written answers
          </Chip>
        </div>
      </div>

      {failed ? (
        <Card>
          <ErrorState title="The queue didn't load" onRetry={load} />
        </Card>
      ) : !items ? (
        <PageLoader />
      ) : visible.length === 0 ? (
        <Card>
          <EmptyState icon={<PenCheck className="size-5" />} title="Nothing to mark" description="New submissions and written answers will appear here." />
        </Card>
      ) : (
        <>
          <p className="mb-2 text-sm text-muted-foreground">
            {visible.length} waiting{visible.length >= 500 ? ", showing the oldest 500" : ""}
          </p>
          <ul className="divide-y divide-border rounded-md border border-border bg-surface">
            {visible.map((item) => (
              <li key={`${item.type}-${item.id}`}>
                <Link
                  href={`/admin/marking/${item.type}/${item.id}`}
                  className="grid gap-1 px-4 py-3 transition-colors hover:bg-muted sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] sm:items-center sm:gap-4"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-foreground">{item.learnerName}</span>
                    <span className="block truncate text-xs text-muted-foreground">{item.studentId ?? item.learnerEmail}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm text-foreground">{item.activityTitle}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {item.type === "attempt" ? "Written answers" : item.activityKind ? ACTIVITY_KIND_LABELS[item.activityKind] : "Submission"}, {item.courseTitle}
                    </span>
                  </span>
                  <span className="flex flex-wrap items-center gap-2 sm:justify-end">
                    {item.isLate && <Badge tone="warning">Late</Badge>}
                    {item.type === "submission" && item.version > 1 && <Badge>Resubmitted</Badge>}
                    {item.peerFallback && <Badge tone="primary">Peer review overdue</Badge>}
                    <span className="whitespace-nowrap text-xs text-muted-foreground">{timeAgo(item.submittedAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
