"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Card, EmptyState } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDateTime } from "@/lib/utils";
import { SwordsIcon } from "@/components/ui/icons";
import type { Tournament } from "@/types";

interface MatchRef {
  id: string;
  name: string;
  status: Tournament["status"];
  matchDate: number;
  prizePool: number;
  mode: string;
  map: string;
  slot: number | null;
}

export function MyMatches() {
  const { user } = useAuth();
  const [matches, setMatches] = useState<MatchRef[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch(`/api/matches?uid=${user.uid}`)
      .then((r) => r.json())
      .then((d) => setMatches(d.tournaments || []))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="container py-16">
        <EmptyState
          title="Login to view your matches"
          description="Track every tournament you've joined."
          action={
            <Link href="/login" className="rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold">
              Login
            </Link>
          }
        />
      </div>
    );
  }

  const played = matches.filter((m) => m.status === "completed").length;
  const live = matches.filter((m) => m.status === "ongoing").length;
  const upcoming = matches.filter((m) => m.status === "upcoming").length;

  return (
    <div className="container py-8">
      <h1 className="mb-6 text-2xl font-bold text-white sm:text-3xl">My Matches</h1>

      <div className="mb-6 grid grid-cols-3 gap-3">
        <Card className="text-center">
          <p className="text-2xl font-bold text-white">{played}</p>
          <p className="text-xs text-white/50">Played</p>
        </Card>
        <Card className="text-center">
          <p className="text-2xl font-bold text-brand-orange-300">{live}</p>
          <p className="text-xs text-white/50">Live</p>
        </Card>
        <Card className="text-center">
          <p className="text-2xl font-bold text-brand-purple-300">{upcoming}</p>
          <p className="text-xs text-white/50">Upcoming</p>
        </Card>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-ink-800/60" />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <EmptyState
          title="You haven't joined any tournaments"
          description="Browse live tournaments and register to start competing."
          icon={<SwordsIcon />}
          action={
            <Link href="/tournaments" className="rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold">
              Browse Tournaments
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {matches.map((m) => (
            <Link
              key={m.id}
              href={`/tournaments/${m.id}`}
              className="flex items-center gap-4 rounded-2xl border border-white/10 bg-ink-800/60 p-4 transition hover:border-brand-purple/30"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="truncate font-semibold text-white">{m.name}</h4>
                  <StatusBadge status={m.status} />
                </div>
                <p className="text-xs text-white/50">
                  {m.mode} · {m.map} · Slot {m.slot ?? "—"} · {formatDateTime(m.matchDate)}
                </p>
              </div>
              <span className="text-sm font-semibold text-white">₹{m.prizePool}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
