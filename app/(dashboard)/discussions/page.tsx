"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Badge, Button, Card, Chip, EmptyState, ErrorState, Field, Input, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { Search } from "@/components/ui/icons";
import { MessageSquare } from "@/components/ui/icons-extra";
import { MarkdownField } from "@/components/discussions/DiscussionParts";
import { createThread, formatPostTime, getSpaces, listThreads, type SpaceInfo, type ThreadKind, type ThreadList } from "@/lib/api/discussions";
import { cn } from "@/lib/utils";

type Sort = "recent" | "unanswered" | "active";

export default function DiscussionsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Discussions />
    </Suspense>
  );
}

function Discussions() {
  const params = useSearchParams();
  const router = useRouter();
  const courseId = params.get("courseId") ?? "";
  const lessonId = params.get("lessonId") ?? "";
  const spaceParam = params.get("space") ?? "course";

  const [spaces, setSpaces] = useState<SpaceInfo[] | null>(null);
  const [list, setList] = useState<ThreadList | null>(null);
  const [failed, setFailed] = useState(false);
  const [sort, setSort] = useState<Sort>("recent");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [writing, setWriting] = useState(false);

  const active = spaces?.find((space) => (spaceParam === "course" ? space.space === "course" : space.cohortId === spaceParam)) ?? spaces?.[0] ?? null;

  useEffect(() => {
    if (!courseId) return;
    getSpaces(courseId)
      .then(setSpaces)
      .catch(() => setFailed(true));
  }, [courseId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(async () => {
    if (!active) return;
    try {
      setList(
        await listThreads({
          space: active.space,
          courseId: active.space === "course" ? active.courseId : undefined,
          cohortId: active.space === "cohort" ? active.cohortId : undefined,
          lessonId: lessonId || undefined,
          sort,
          q: search || undefined,
          page,
        })
      );
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [active, lessonId, sort, search, page]);

  useEffect(() => {
    load();
  }, [load]);

  function switchSpace(space: SpaceInfo) {
    const next = new URLSearchParams(params.toString());
    next.set("space", space.space === "course" ? "course" : space.cohortId!);
    setPage(1);
    router.replace(`/discussions?${next.toString()}`);
  }

  if (!courseId) {
    return (
      <Card>
        <EmptyState icon={<MessageSquare className="size-5" />} title="Choose a course" description="Open one of your courses and choose Discussion to see its threads." />
      </Card>
    );
  }
  if (failed && !spaces) {
    return (
      <Card>
        <ErrorState title="This discussion didn't load" description="You may need to enroll in the course first." onRetry={() => router.refresh()} />
      </Card>
    );
  }
  if (!spaces) return <PageLoader />;
  if (!active) {
    return (
      <Card>
        <EmptyState title="No discussion here" description="Enroll in this course to join its discussion." />
      </Card>
    );
  }

  const lastPage = list ? Math.max(1, Math.ceil(list.total / list.pageSize)) : 1;
  const threadQuery = `?courseId=${courseId}`;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Discussion"
        description="Ask questions, help each other, and talk about the course. Be kind, and don't share answers to graded work."
        actions={
          !writing ? (
            <Button onClick={() => setWriting(true)} icon={<MessageSquare />}>
              Start a thread
            </Button>
          ) : undefined
        }
      />

      {spaces.length > 1 && (
        <div className="mb-5 flex gap-1 overflow-x-auto border-b border-border" role="tablist" aria-label="Discussion spaces">
          {spaces.map((space) => {
            const selected = space === active;
            return (
              <button
                key={space.cohortId ?? "course"}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => switchSpace(space)}
                className={cn(
                  "-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors",
                  selected ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {space.space === "course" ? "Course discussion" : space.label}
              </button>
            );
          })}
        </div>
      )}

      {lessonId && (
        <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          Showing questions about one lesson.
          <Link href={`/discussions?courseId=${courseId}`} className="font-medium text-primary hover:underline">
            Show all threads
          </Link>
        </p>
      )}

      {writing && (
        <NewThread
          space={active}
          lessonId={lessonId || undefined}
          onCancel={() => setWriting(false)}
          onPosted={(id) => {
            toast.success("Your thread is posted");
            router.push(`/discussions/${id}${threadQuery}`);
          }}
        />
      )}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          {(["recent", "unanswered", "active"] as Sort[]).map((option) => (
            <Chip
              key={option}
              selected={sort === option}
              onClick={() => {
                setSort(option);
                setPage(1);
              }}
            >
              {option === "recent" ? "Recent" : option === "unanswered" ? "Unanswered" : "Most active"}
            </Chip>
          ))}
        </div>
        <div className="sm:ml-auto sm:w-64">
          <Input type="search" aria-label="Search threads" placeholder="Search" icon={<Search />} value={searchInput} onChange={(event) => setSearchInput(event.target.value)} />
        </div>
      </div>

      {failed ? (
        <Card>
          <ErrorState title="Threads didn't load" onRetry={load} />
        </Card>
      ) : !list ? (
        <PageLoader />
      ) : list.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<MessageSquare className="size-5" />}
            title={search ? "No threads match" : sort === "unanswered" ? "Every question has an answer" : "No threads yet"}
            description={search ? "Try other words." : "Start the first one. Someone else probably has the same question."}
          />
        </Card>
      ) : (
        <>
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {list.items.map((thread) => (
              <li key={thread._id}>
                <Link href={`/discussions/${thread._id}${threadQuery}`} className="block px-4 py-3 transition-colors hover:bg-muted focus-visible:-outline-offset-2">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium text-foreground">{thread.title}</span>
                    {thread.pinned && <Badge>Pinned</Badge>}
                    {thread.locked && <Badge>Locked</Badge>}
                    {thread.hidden && <Badge tone="danger">Hidden</Badge>}
                  </span>
                  <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{thread.excerpt}</span>
                  <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    {thread.kind === "question" ? (
                      <Badge tone={thread.answered ? "success" : "neutral"} dot>
                        {thread.answered ? "Answered" : "Question"}
                      </Badge>
                    ) : (
                      <span>Discussion</span>
                    )}
                    <span>
                      {thread.author}
                      {thread.staffLabel ? ` (${thread.staffLabel})` : ""}
                    </span>
                    <span className="tabular-nums">
                      {thread.replyCount} repl{thread.replyCount === 1 ? "y" : "ies"}, last {formatPostTime(thread.lastActivityAt)}
                    </span>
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
    </div>
  );
}

function NewThread({ space, lessonId, onCancel, onPosted }: { space: SpaceInfo; lessonId?: string; onCancel: () => void; onPosted: (id: string) => void }) {
  const showError = useErrorDialog();
  const [kind, setKind] = useState<ThreadKind>("question");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const view = await createThread({
        space: space.space,
        courseId: space.space === "course" ? space.courseId : undefined,
        cohortId: space.space === "cohort" ? space.cohortId : undefined,
        lessonId,
        kind,
        title: title.trim(),
        body: body.trim(),
      });
      onPosted(view.thread._id);
    } catch (error) {
      setSaving(false);
      showError({ title: "Your thread wasn't posted", error });
    }
  }

  return (
    <form onSubmit={submit} className="mb-6 space-y-4 rounded-lg border border-border bg-surface p-5">
      <p className="text-sm text-muted-foreground">Posting in {space.space === "course" ? "the course discussion" : space.label}.</p>
      <fieldset className="flex gap-6">
        <legend className="sr-only">Kind of thread</legend>
        {(["question", "discussion"] as ThreadKind[]).map((option) => (
          <label key={option} className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
            <input type="radio" name="thread-kind" className="size-4" checked={kind === option} onChange={() => setKind(option)} />
            {option === "question" ? "Question" : "Discussion"}
          </label>
        ))}
      </fieldset>
      <Field label="Title" htmlFor="thread-title">
        <Input
          id="thread-title"
          placeholder={kind === "question" ? "Why does my loop print the last item twice?" : "Share what you built this week"}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </Field>
      <MarkdownField
        id="thread-body"
        label={kind === "question" ? "Your question" : "What you'd like to talk about"}
        value={body}
        onChange={setBody}
        placeholder={kind === "question" ? "What you tried, what happened, and what you expected." : ""}
      />
      <div className="flex gap-2">
        <Button type="submit" loading={saving} disabled={!title.trim() || !body.trim()}>
          Post thread
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
