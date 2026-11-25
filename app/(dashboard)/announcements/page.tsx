"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Badge, Button, Card, EmptyState, ErrorState, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { Megaphone } from "@/components/ui/icons-extra";
import { authorName, formatPosted, listMyAnnouncements, plainExcerpt, type Announcement } from "@/lib/api/announcements";

export default function AnnouncementsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Announcements />
    </Suspense>
  );
}

function Announcements() {
  const courseId = useSearchParams().get("courseId") ?? undefined;
  const showError = useErrorDialog();
  const [items, setItems] = useState<Announcement[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const page = await listMyAnnouncements({ courseId });
      setItems(page.items);
      setHasMore(page.hasMore);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  async function more() {
    if (!items?.length) return;
    try {
      const page = await listMyAnnouncements({ courseId, before: items[items.length - 1].createdAt });
      setItems([...items, ...page.items]);
      setHasMore(page.hasMore);
    } catch (error) {
      showError({ title: "Older announcements didn't load", error });
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Announcements"
        description={courseId ? "News for this course, its programme and your cohort." : "News from your instructors and coordinators."}
        actions={
          courseId ? (
            <Link href="/announcements" className="text-sm font-medium text-primary hover:underline">
              Show all announcements
            </Link>
          ) : undefined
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
          <EmptyState icon={<Megaphone className="size-5" />} title="No announcements yet" description="When your instructors post news, it appears here and in your notifications." />
        </Card>
      ) : (
        <div className="space-y-3">
          <ul className="divide-y divide-border rounded-md border border-border bg-surface">
            {items.map((item) => (
              <li key={item._id}>
                <Link href={`/announcements/${item._id}`} className="block px-4 py-4 transition-colors hover:bg-muted">
                  <span className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{item.audienceLabel}</span>
                    {item.pinned && <Badge tone="primary">Pinned</Badge>}
                  </span>
                  <span className="mt-1 block font-medium text-foreground">{item.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{plainExcerpt(item.body)}</span>
                  <span className="mt-1.5 block text-xs text-muted-foreground">
                    {authorName(item)}, {formatPosted(item.createdAt)}
                  </span>
                </Link>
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
    </div>
  );
}
