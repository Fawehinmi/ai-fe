"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Card, ErrorState, PageLoader } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { Markdown } from "@/components/learn/Markdown";
import { authorName, formatPosted, getAnnouncement, type Announcement } from "@/lib/api/announcements";

export default function AnnouncementPage() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<Announcement | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setItem(await getAnnouncement(id));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const back = (
    <Link href="/announcements" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      All announcements
    </Link>
  );

  if (failed) {
    return (
      <div className="mx-auto max-w-3xl">
        {back}
        <Card>
          <ErrorState title="This announcement didn't load" description="It may have been deleted." onRetry={load} />
        </Card>
      </div>
    );
  }
  if (!item) return <PageLoader />;

  return (
    <article className="mx-auto max-w-3xl">
      {back}
      <header className="mb-8">
        <p className="text-sm text-muted-foreground">{item.audienceLabel}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{item.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          From {authorName(item)}, {formatPosted(item.createdAt)}
          {item.editedAt ? ". Edited" : ""}
        </p>
      </header>
      <Markdown source={item.body} />
    </article>
  );
}
