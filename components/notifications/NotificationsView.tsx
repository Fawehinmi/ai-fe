"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Card, CardHeader, EmptyState, ErrorState, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { Bell } from "@/components/ui/icons-extra";
import {
  EMAIL_CHOICES,
  getEmailPreferences,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  relativeTime,
  saveEmailPreferences,
  type AppNotification,
} from "@/lib/api/notifications";
import { cn } from "@/lib/utils";

const DAY = new Intl.DateTimeFormat("en-NG", { weekday: "long", day: "numeric", month: "long" });

function dayLabel(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return DAY.format(date);
}

export function NotificationsView() {
  const router = useRouter();
  const showError = useErrorDialog();
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [unread, setUnread] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const page = await listNotifications({ limit: 30 });
      setItems(page.items);
      setUnread(page.unreadCount);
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
    setLoadingMore(true);
    try {
      const page = await listNotifications({ before: items[items.length - 1].createdAt, limit: 30 });
      setItems([...items, ...page.items]);
      setHasMore(page.hasMore);
    } catch (error) {
      showError({ title: "Older notifications didn't load", error });
    } finally {
      setLoadingMore(false);
    }
  }

  async function readAll() {
    try {
      await markAllNotificationsRead();
      setItems((current) => current?.map((item) => ({ ...item, readAt: item.readAt ?? new Date().toISOString() })) ?? null);
      setUnread(0);
    } catch (error) {
      showError({ title: "Notifications weren't marked as read", error });
    }
  }

  function open(item: AppNotification) {
    if (!item.readAt) markNotificationRead(item._id).catch(() => undefined);
    if (item.link) router.push(item.link);
  }

  const groups: [string, AppNotification[]][] = [];
  for (const item of items ?? []) {
    const label = dayLabel(item.createdAt);
    const last = groups[groups.length - 1];
    if (last && last[0] === label) last[1].push(item);
    else groups.push([label, [item]]);
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Grades, deadlines, announcements, replies and classes, in one place."
        actions={
          unread > 0 ? (
            <Button variant="secondary" onClick={readAll}>
              Mark all read
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div>
          {failed ? (
            <Card>
              <ErrorState title="Notifications didn't load" onRetry={load} />
            </Card>
          ) : !items ? (
            <PageLoader />
          ) : items.length === 0 ? (
            <Card>
              <EmptyState icon={<Bell className="size-5" />} title="Nothing yet" description="When something needs your attention, it appears here." />
            </Card>
          ) : (
            <div className="space-y-6">
              {groups.map(([label, list]) => (
                <section key={label} aria-label={label}>
                  <h2 className="mb-2 text-base font-semibold text-foreground">{label}</h2>
                  <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
                    {list.map((item) => (
                      <li key={item._id}>
                        <button type="button" onClick={() => open(item)} className="flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:-outline-offset-2">
                          <span aria-hidden="true" className={cn("mt-1.5 size-2 shrink-0 rounded-full", item.readAt ? "bg-transparent" : "bg-primary")} />
                          <span className="min-w-0 flex-1">
                            <span className={cn("block text-sm text-foreground", !item.readAt && "font-medium")}>{item.title}</span>
                            {item.body && <span className="mt-0.5 block text-sm text-muted-foreground">{item.body}</span>}
                          </span>
                          <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{relativeTime(item.createdAt)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              {hasMore && (
                <Button variant="secondary" loading={loadingMore} onClick={more}>
                  Load more
                </Button>
              )}
            </div>
          )}
        </div>

        <EmailSettings />
      </div>
    </>
  );
}

function EmailSettings() {
  const showError = useErrorDialog();
  const [saved, setSaved] = useState<Record<string, boolean> | null>(null);
  const [values, setValues] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getEmailPreferences()
      .then((result) => {
        setSaved(result.email);
        setValues(result.email);
      })
      .catch(() => setSaved({}));
  }, []);

  const dirty = saved !== null && EMAIL_CHOICES.some((choice) => values[choice.key] !== saved[choice.key]);

  async function save() {
    setSaving(true);
    try {
      const result = await saveEmailPreferences(values);
      setSaved(result.email);
      setValues(result.email);
      toast.success("Email settings saved");
    } catch (error) {
      showError({ title: "Your email settings weren't saved", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Email settings" description="Everything always appears here. Choose what you also want by email." />
      {saved === null ? (
        <p className="mt-4 text-sm text-muted-foreground">Loading</p>
      ) : (
        <div className="mt-4 space-y-4">
          {EMAIL_CHOICES.map((choice) => (
            <label key={choice.key} className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                className="mt-0.5 size-4"
                checked={Boolean(values[choice.key])}
                onChange={(event) => setValues((current) => ({ ...current, [choice.key]: event.target.checked }))}
              />
              <span>
                <span className="block text-sm font-medium text-foreground">{choice.label}</span>
                <span className="block text-sm text-muted-foreground">{choice.description}</span>
              </span>
            </label>
          ))}
          <p className="border-t border-border pt-3 text-sm text-muted-foreground">
            Emails about applications, payments, sign-in codes and your account always go out, so you never miss a deadline that could cost you your place.
          </p>
          <Button fullWidth variant="secondary" loading={saving} disabled={!dirty} onClick={save}>
            Save email settings
          </Button>
        </div>
      )}
    </Card>
  );
}
