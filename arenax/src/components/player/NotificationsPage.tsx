"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { EmptyState } from "@/components/ui/Card";
import { BellIcon } from "@/components/ui/icons";
import { relativeTime } from "@/lib/utils";
import type { NotificationItem } from "@/types";

export function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async (uid: string) => {
    const res = await fetch(`/api/notifications?uid=${uid}`);
    const data = await res.json();
    setItems(data.items || []);
    setLoading(false);
  };

  useEffect(() => {
    if (user) load(user.uid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const markRead = async (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (user) await fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid: user.uid, id }),
    });
  };

  if (!user) {
    return (
      <div className="container py-16">
        <EmptyState
          title="Login to see notifications"
          action={
            <Link href="/login" className="rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold">
              Login
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-8">
      <h1 className="mb-6 text-2xl font-bold text-white sm:text-3xl">Notifications</h1>
      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-ink-800/60" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="No notifications" description="We'll notify you about matches and payouts." icon={<BellIcon />} />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <button
              key={n.id}
              onClick={() => !n.read && markRead(n.id)}
              className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${
                n.read ? "border-white/5 bg-ink-800/40" : "border-brand-purple/30 bg-brand-purple/5"
              }`}
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-purple/15 text-brand-purple-300">
                <BellIcon className="h-4 w-4" />
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-white">{n.title}</h4>
                  {!n.read && <span className="h-2 w-2 rounded-full bg-brand-purple-400" />}
                </div>
                <p className="mt-0.5 text-sm text-white/60">{n.body}</p>
                <p className="mt-1 text-xs text-white/40">{relativeTime(n.createdAt)}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
