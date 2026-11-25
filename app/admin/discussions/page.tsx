"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge, Button, Card, Chip, EmptyState, ErrorState, PageHeader, PageLoader } from "@/components/ui";
import { MessageSquare } from "@/components/ui/icons-extra";
import { SelectInput } from "@/components/ui/SelectInput";
import { getStaffDiscussionSpaces, listStaffThreads, type StaffThreadList } from "@/lib/api/discussions";
import { relativeTime } from "@/lib/api/notifications";

type Filter = "unanswered" | "all";

export default function StaffDiscussionsPage() {
  const [filter, setFilter] = useState<Filter>("unanswered");
  const [space, setSpace] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<StaffThreadList | null>(null);
  const [spaces, setSpaces] = useState<{ courses: { _id: string; title: string }[]; cohorts: { _id: string; name: string }[] }>({ courses: [], cohorts: [] });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getStaffDiscussionSpaces()
      .then(setSpaces)
      .catch(() => undefined);
  }, []);

  const load = useCallback(async () => {
    const [kind, id] = space.split(":");
    try {
      setData(
        await listStaffThreads({
          filter,
          page,
          courseId: kind === "course" ? id : undefined,
          cohortId: kind === "cohort" ? id : undefined,
        })
      );
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [filter, space, page]);

  useEffect(() => {
    load();
  }, [load]);

  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <PageHeader title="Discussions" description="Threads in the courses and cohorts you look after. Unanswered questions come first, oldest at the top." />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          <Chip
            selected={filter === "unanswered"}
            count={data?.unansweredCount}
            onClick={() => {
              setFilter("unanswered");
              setPage(1);
            }}
          >
            Unanswered questions
          </Chip>
          <Chip
            selected={filter === "all"}
            onClick={() => {
              setFilter("all");
              setPage(1);
            }}
          >
            All threads
          </Chip>
        </div>
        <div className="sm:ml-auto sm:w-72">
          <SelectInput
            aria-label="Course or cohort"
            value={space}
            onChange={(event) => {
              setSpace(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All your courses and cohorts</option>
            {spaces.courses.length > 0 && (
              <optgroup label="Courses">
                {spaces.courses.map((course) => (
                  <option key={course._id} value={`course:${course._id}`}>
                    {course.title}
                  </option>
                ))}
              </optgroup>
            )}
            {spaces.cohorts.length > 0 && (
              <optgroup label="Cohorts">
                {spaces.cohorts.map((cohort) => (
                  <option key={cohort._id} value={`cohort:${cohort._id}`}>
                    {cohort.name} cohort
                  </option>
                ))}
              </optgroup>
            )}
          </SelectInput>
        </div>
      </div>

      {failed ? (
        <Card>
          <ErrorState title="Discussions didn't load" onRetry={load} />
        </Card>
      ) : !data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<MessageSquare className="size-5" />}
            title={filter === "unanswered" ? "Every question has an answer" : "No threads yet"}
            description={filter === "unanswered" ? "New questions from learners will appear here, and in your notifications." : "Threads appear here when learners start them."}
          />
        </Card>
      ) : (
        <>
          <ul className="divide-y divide-border rounded-md border border-border bg-surface">
            {data.items.map((thread) => (
              <li key={thread._id}>
                <Link href={`/admin/discussions/${thread._id}`} className="block px-4 py-3.5 transition-colors hover:bg-muted">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-xs text-muted-foreground">{thread.spaceLabel}</span>
                    {thread.kind === "question" ? (
                      thread.answered ? (
                        <Badge tone="success" dot>
                          Answered
                        </Badge>
                      ) : (
                        <Badge>Question</Badge>
                      )
                    ) : (
                      <Badge>Discussion</Badge>
                    )}
                    {thread.kind === "question" && !thread.answered && !thread.staffReplied && <Badge tone="warning">No staff reply yet</Badge>}
                    {thread.pinned && <Badge tone="primary">Pinned</Badge>}
                    {thread.locked && <Badge>Locked</Badge>}
                    {thread.hidden && <Badge tone="danger">Hidden</Badge>}
                  </span>
                  <span className="mt-1.5 block font-medium text-foreground">{thread.title}</span>
                  <span className="mt-0.5 line-clamp-2 block text-sm text-muted-foreground">{thread.excerpt}</span>
                  <span className="mt-1.5 block text-xs text-muted-foreground">
                    {thread.author}
                    {thread.staffLabel ? ` (${thread.staffLabel})` : ""}, asked {relativeTime(thread.createdAt)}, {thread.replyCount} repl
                    {thread.replyCount === 1 ? "y" : "ies"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {lastPage > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Page {page} of {lastPage}
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                <Button size="sm" variant="secondary" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
