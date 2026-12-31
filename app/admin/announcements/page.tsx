"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge, Button, ButtonLink, Card, EmptyState, ErrorState, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { Plus } from "@/components/ui/icons";
import { Megaphone } from "@/components/ui/icons-extra";
import { Markdown } from "@/components/learn/Markdown";
import {
  authorName,
  deleteAnnouncement,
  formatPosted,
  listStaffAnnouncements,
  plainExcerpt,
  updateAnnouncement,
  type Announcement,
} from "@/lib/api/announcements";

export default function StaffAnnouncementsPage() {
  const showError = useErrorDialog();
  const [items, setItems] = useState<Announcement[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const page = await listStaffAnnouncements();
      setItems(page.items);
      setHasMore(page.hasMore);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function more() {
    if (!items?.length) return;
    try {
      const page = await listStaffAnnouncements({ before: items[items.length - 1].createdAt });
      setItems([...items, ...page.items]);
      setHasMore(page.hasMore);
    } catch (error) {
      showError({ title: "Older announcements didn't load", error });
    }
  }

  async function run(id: string, action: () => Promise<void>) {
    setBusy(id);
    try {
      await action();
    } catch (error) {
      showError({ title: "That didn't work", error });
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Announcements"
        description="News for a course, a cohort, a programme or everyone. Learners see it in the app, and by email if you choose."
        actions={
          <ButtonLink href="/admin/announcements/new" icon={<Plus />}>
            New announcement
          </ButtonLink>
        }
      />

      {failed ? (
        <Card>
          <ErrorState title="Announcements didn't load" onRetry={load} />
        </Card>
      ) : !items ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <Card>
          <EmptyState icon={<Megaphone className="size-5" />} title="No announcements yet" description="Post the first one to welcome a cohort or share news about a course." />
        </Card>
      ) : (
        <div className="space-y-3">
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {items.map((item) => (
              <li key={item._id} className="px-4 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground">{item.title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      To {item.audienceLabel === "Everyone" ? "everyone" : item.audienceLabel}. {authorName(item)}, {formatPosted(item.createdAt)}
                      {typeof item.recipientsCount === "number" ? `. Sent to ${item.recipientsCount} ${item.recipientsCount === 1 ? "person" : "people"}` : ""}
                      {item.emailed ? ", also by email" : ", in the app only"}
                      {item.editedAt ? ". Edited" : ""}
                    </p>
                  </div>
                  {item.pinned && <Badge tone="primary">Pinned</Badge>}
                </div>

                {expanded === item._id ? (
                  <div className="mt-3 rounded-md border border-border p-4">
                    <Markdown source={item.body} />
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-foreground">{plainExcerpt(item.body)}</p>
                )}

                <div className="-ml-3 mt-2 flex flex-wrap items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setExpanded(expanded === item._id ? null : item._id)}>
                    {expanded === item._id ? "Show less" : "Read in full"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy === item._id}
                    onClick={() =>
                      run(item._id, async () => {
                        const updated = await updateAnnouncement(item._id, { pinned: !item.pinned });
                        setItems((current) => current?.map((entry) => (entry._id === item._id ? { ...entry, pinned: updated.pinned } : entry)) ?? null);
                        toast.success(updated.pinned ? "Pinned to the top" : "Unpinned");
                      })
                    }
                  >
                    {item.pinned ? "Unpin" : "Pin"}
                  </Button>
                  <Link href={`/admin/announcements/new?edit=${item._id}`} className="inline-flex h-8 items-center rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
                    Edit
                  </Link>
                  {confirmDelete === item._id ? (
                    <span className="flex items-center gap-1">
                      <span className="px-2 text-sm text-muted-foreground">Delete for everyone?</span>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="text-danger"
                        loading={busy === item._id}
                        onClick={() =>
                          run(item._id, async () => {
                            await deleteAnnouncement(item._id);
                            setItems((current) => current?.filter((entry) => entry._id !== item._id) ?? null);
                            toast.success("Announcement deleted");
                          })
                        }
                      >
                        Delete
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(null)}>
                        Keep
                      </Button>
                    </span>
                  ) : (
                    <Button size="sm" variant="danger-ghost" onClick={() => setConfirmDelete(item._id)}>
                      Delete
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {hasMore && (
            <Button variant="secondary" onClick={more}>
              Load more
            </Button>
          )}
        </div>
      )}
    </>
  );
}
