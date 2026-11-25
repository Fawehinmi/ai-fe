"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { IconButton } from "@/components/ui/Button";
import { Bell } from "@/components/ui/icons-extra";
import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  relativeTime,
  type AppNotification,
} from "@/lib/api/notifications";
import { cn } from "@/lib/utils";

const POLL_MS = 60_000;

export function NotificationBell() {
  const pathname = usePathname();
  const router = useRouter();
  const wrapper = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[] | null>(null);

  const allHref = pathname.startsWith("/admin") ? "/admin/notifications" : "/notifications";

  const refresh = useCallback(() => {
    getUnreadCount()
      .then(setCount)
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);

  // Close when moving to another page
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function toggle() {
    if (open) return setOpen(false);
    setOpen(true);
    try {
      const page = await listNotifications({ limit: 10 });
      setItems(page.items);
      setCount(page.unreadCount);
    } catch {
      setItems([]);
    }
  }

  function openItem(item: AppNotification) {
    if (!item.readAt) {
      setItems((current) => current?.map((entry) => (entry._id === item._id ? { ...entry, readAt: new Date().toISOString() } : entry)) ?? null);
      setCount((value) => Math.max(0, value - 1));
      markNotificationRead(item._id).catch(() => undefined);
    }
    setOpen(false);
    router.push(item.link || allHref);
  }

  async function readAll() {
    setItems((current) => current?.map((entry) => ({ ...entry, readAt: entry.readAt ?? new Date().toISOString() })) ?? null);
    setCount(0);
    markAllNotificationsRead().catch(() => refresh());
  }

  return (
    <div ref={wrapper} className="relative">
      <IconButton label={count ? `Notifications, ${count} unread` : "Notifications"} icon={<Bell className="size-5" />} onClick={toggle} />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-none tabular-nums text-white"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-full z-30 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border border-border bg-surface shadow-overlay"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-sm font-semibold text-foreground">Notifications</p>
            {count > 0 && (
              <button type="button" onClick={readAll} className="text-xs font-medium text-primary hover:underline">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[60vh] overflow-y-auto">
            {items === null ? (
              <p className="px-4 py-6 text-sm text-muted-foreground">Loading</p>
            ) : items.length === 0 ? (
              <p className="px-4 py-6 text-sm text-muted-foreground">Nothing yet. Grades, replies, announcements and reminders will appear here.</p>
            ) : (
              <ul className="divide-y divide-border">
                {items.map((item) => (
                  <li key={item._id}>
                    <button
                      type="button"
                      onClick={() => openItem(item)}
                      className={cn("flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-muted", !item.readAt && "bg-primary-soft/40")}
                    >
                      <span aria-hidden="true" className={cn("mt-1.5 size-2 shrink-0 rounded-full", item.readAt ? "bg-transparent" : "bg-primary")} />
                      <span className="min-w-0 flex-1">
                        <span className={cn("block text-sm leading-snug text-foreground", !item.readAt && "font-semibold")}>{item.title}</span>
                        {item.body && <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">{item.body}</span>}
                        <span className="mt-1 block text-[11px] text-muted-foreground">{relativeTime(item.createdAt)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link href={allHref} className="block border-t border-border px-4 py-2.5 text-center text-sm font-medium text-primary hover:bg-muted">
            See all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
