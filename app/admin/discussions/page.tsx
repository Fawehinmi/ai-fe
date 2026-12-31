"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge, Card, Tab, TabBar, EmptyState, ErrorState, PageHeader, PageLoader, Pager } from "@/components/ui";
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


  return (
    <>
      <PageHeader title="Discussions" description="Threads in the courses and cohorts you look after. Unanswered questions come first, oldest at the top." />

      <TabBar label="Which threads">
        <Tab
          selected={filter === "unanswered"}
          count={data?.unansweredCount}
          onClick={() => {
            setFilter("unanswered");
            setPage(1);
          }}
        >
          Unanswered questions
        </Tab>
        <Tab
          selected={filter === "all"}
          onClick={() => {
            setFilter("all");
            setPage(1);
          }}
        >
          All threads
        </Tab>
      </TabBar>

      <div className="mb-4">
        <div className="sm:w-72">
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
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {data.items.map((thread) => (
              <li key={thread._id}>
                <Link href={`/admin/discussions/${thread._id}`} className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-muted sm:flex-row sm:items-start sm:justify-between">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-foreground">{thread.title}</span>
                    <span className="mt-0.5 line-clamp-1 block text-sm text-muted-foreground">{thread.excerpt}</span>
                    <span className="mt-1.5 block text-sm text-muted-foreground">
                      {thread.spaceLabel}. {thread.author}
                      {thread.staffLabel ? ` (${thread.staffLabel})` : ""}, {relativeTime(thread.createdAt)}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-wrap items-center gap-2 sm:w-64 sm:justify-end">
                    {thread.pinned && <Badge tone="primary">Pinned</Badge>}
                    {thread.locked && <Badge>Locked</Badge>}
                    {thread.hidden && <Badge tone="danger">Hidden</Badge>}
                    {thread.kind === "question" &&
                      (thread.answered ? (
                        <Badge tone="success" dot>
                          Answered
                        </Badge>
                      ) : !thread.staffReplied ? (
                        <Badge tone="warning">No staff reply yet</Badge>
                      ) : null)}
                    <span className="whitespace-nowrap text-sm tabular-nums text-muted-foreground">
                      {thread.replyCount} repl{thread.replyCount === 1 ? "y" : "ies"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Pager page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
