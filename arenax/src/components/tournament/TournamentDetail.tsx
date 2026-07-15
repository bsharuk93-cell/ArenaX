"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Tournament } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toaster";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge, Avatar } from "@/components/ui/StatusBadge";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";
import {
  CalendarIcon,
  CoinsIcon,
  MapIcon,
  SwordsIcon,
  TrophyIcon,
  UsersIcon,
  WalletIcon,
  ShieldIcon,
  CheckIcon,
} from "@/components/ui/icons";

export function TournamentDetail({ tournament: initial }: { tournament: Tournament }) {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [tournament, setTournament] = useState(initial);
  const [joinOpen, setJoinOpen] = useState(false);
  const [slot, setSlot] = useState<number | null>(null);
  const [ign, setIgn] = useState("");
  const [loading, setLoading] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const takenSlots = useMemo(
    () => new Set(tournament.participants.map((p) => p.slot)),
    [tournament.participants],
  );
  const hasJoined = useMemo(
    () => !!user && tournament.participants.some((p) => p.uid === user.uid),
    [user, tournament.participants],
  );
  const canReveal =
    tournament.revealRoom && (tournament.status === "ongoing" || hasJoined);

  const openJoin = () => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (tournament.status === "completed" || tournament.status === "cancelled") {
      toast("Registration is closed for this tournament.", "error");
      return;
    }
    setSlot(null);
    setIgn(user.inGameName || "");
    setJoinOpen(true);
  };

  const confirmJoin = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/tournaments/${tournament.id}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: user.uid,
          displayName: user.displayName,
          inGameName: ign || user.displayName,
          slot: slot ?? tournament.participants.length + 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to join");
      setTournament((t) => ({
        ...t,
        availableSlots: Math.max(0, t.availableSlots - 1),
        participants: [
          ...t.participants,
          {
            uid: user.uid,
            displayName: user.displayName,
            inGameName: ign || user.displayName,
            slot: slot ?? t.participants.length + 1,
            joinedAt: Date.now(),
          },
        ],
      }));
      toast("You're in! Good luck.", "success");
      setJoinOpen(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to join", "error");
    } finally {
      setLoading(false);
    }
  };

  const filled = tournament.totalSlots - tournament.availableSlots;
  const pct = tournament.totalSlots ? Math.round((filled / tournament.totalSlots) * 100) : 0;

  return (
    <div>
      {/* Banner */}
      <div className="relative h-48 w-full overflow-hidden sm:h-64">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tournament.bannerURL || "/banners/placeholder.svg"} alt={tournament.name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/50 to-transparent" />
        <div className="container absolute bottom-4 left-1/2 -translate-x-1/2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={tournament.status} />
            {tournament.categoryNames?.map((c) => (
              <span key={c} className="rounded-full bg-black/50 px-2.5 py-0.5 text-xs text-white/80 backdrop-blur">
                {c}
              </span>
            ))}
            {tournament.featured && (
              <span className="rounded-full bg-brand-orange/90 px-2.5 py-0.5 text-xs font-semibold text-ink-950">
                Featured
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-4xl">{tournament.name}</h1>
        </div>
      </div>

      <div className="container grid gap-6 py-8 lg:grid-cols-3">
        {/* Main */}
        <div className="space-y-6 lg:col-span-2">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat icon={<WalletIcon className="h-5 w-5" />} label="Entry Fee" value={tournament.entryFee ? formatCurrency(tournament.entryFee) : "Free"} />
            <Stat icon={<TrophyIcon className="h-5 w-5" />} label="Prize Pool" value={formatCurrency(tournament.prizePool)} accent />
            <Stat icon={<SwordsIcon className="h-5 w-5" />} label="Per Kill" value={formatCurrency(tournament.perKill)} />
            <Stat icon={<CalendarIcon className="h-5 w-5" />} label="Match Date" value={formatDateTime(tournament.matchDate)} />
            <Stat icon={<MapIcon className="h-5 w-5" />} label="Map" value={tournament.map} />
            <Stat icon={<UsersIcon className="h-5 w-5" />} label="Mode" value={tournament.mode} />
          </div>

          {/* Slot progress */}
          <div className="rounded-2xl border border-white/10 bg-ink-800/60 p-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-white/60">Slots filled</span>
              <span className="font-semibold text-white">
                {filled}/{tournament.totalSlots} · {tournament.availableSlots} left
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-ink-700">
              <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${pct}%` }} />
            </div>
          </div>

          {/* Description / Rules / Terms */}
          <Section title="About">
            <p className="whitespace-pre-line text-sm leading-relaxed text-white/70">
              {tournament.description || "No description provided."}
            </p>
          </Section>
          <Section title="Rules">
            <p className="whitespace-pre-line text-sm leading-relaxed text-white/70">
              {tournament.rules || "Rules will be shared in the room before the match."}
            </p>
          </Section>

          {/* Room reveal */}
          <Section title="Room Details">
            {!tournament.roomId ? (
              <p className="text-sm text-white/50">Room credentials will be revealed before the match.</p>
            ) : !canReveal ? (
              <div className="flex items-center gap-3 rounded-xl bg-ink-900/60 p-4 text-sm text-white/60">
                <ShieldIcon className="h-5 w-5 text-brand-purple-300" />
                {hasJoined
                  ? "Room details unlock when the match goes live."
                  : "Join this tournament to unlock room credentials."}
              </div>
            ) : !revealed ? (
              <button
                onClick={() => setRevealed(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand-purple/40 bg-brand-purple/10 py-3 text-sm font-semibold text-white transition hover:bg-brand-purple/20"
              >
                <ShieldIcon className="h-5 w-5" /> Tap to reveal Room ID & Password
              </button>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-ink-900/60 p-4">
                  <p className="text-xs text-white/40">Room ID</p>
                  <p className="select-all text-lg font-bold text-white">{tournament.roomId}</p>
                </div>
                <div className="rounded-xl bg-ink-900/60 p-4">
                  <p className="text-xs text-white/40">Password</p>
                  <p className="select-all text-lg font-bold text-white">{tournament.roomPassword}</p>
                </div>
              </div>
            )}
          </Section>

          {/* Results */}
          {tournament.status === "completed" && (
            <Section title="Results">
              {tournament.results && tournament.results.length > 0 ? (
                <div className="overflow-hidden rounded-xl border border-white/10">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-ink-900/60 text-white/50">
                      <tr>
                        <th className="px-4 py-2 font-medium">#</th>
                        <th className="px-4 py-2 font-medium">Player</th>
                        <th className="px-4 py-2 font-medium">Kills</th>
                        <th className="px-4 py-2 text-right font-medium">Reward</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tournament.results.map((r) => (
                        <tr key={r.uid} className="border-t border-white/5">
                          <td className="px-4 py-2 font-semibold text-brand-orange-300">{r.position}</td>
                          <td className="px-4 py-2 text-white">{r.displayName}</td>
                          <td className="px-4 py-2 text-white/70">{r.kills}</td>
                          <td className="px-4 py-2 text-right font-semibold text-emerald-300">
                            {formatCurrency(r.reward)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-white/50">Results will be published shortly.</p>
              )}
            </Section>
          )}

          {/* Participants */}
          <Section title={`Joined Members (${tournament.participants.length})`}>
            {tournament.participants.length === 0 ? (
              <p className="text-sm text-white/50">Be the first to join!</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {tournament.participants.map((p) => (
                  <div
                    key={p.uid + p.slot}
                    className="flex items-center gap-3 rounded-xl bg-ink-900/50 p-3"
                  >
                    <Avatar name={p.displayName} size={32} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">{p.displayName}</p>
                      <p className="text-xs text-white/40">{p.inGameName || `Slot ${p.slot}`}</p>
                    </div>
                    <span className="rounded-md bg-ink-700 px-2 py-0.5 text-xs text-white/60">
                      #{p.slot}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Section>

          <Section title="Terms & Conditions">
            <p className="whitespace-pre-line text-xs leading-relaxed text-white/50">
              {tournament.terms ||
                "Entry fees are non-refundable. Prizes are credited after result verification. Cheating results in a permanent ban."}
            </p>
          </Section>
        </div>

        {/* Sidebar - Join */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 space-y-4 rounded-2xl border border-white/10 bg-ink-800/70 p-5 shadow-card">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-white/50">Prize Pool</span>
              <span className="text-xl font-bold text-white">{formatCurrency(tournament.prizePool)}</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-white/50">Entry</span>
              <span className="text-lg font-semibold text-brand-orange-300">
                {tournament.entryFee ? formatCurrency(tournament.entryFee) : "Free"}
              </span>
            </div>

            {hasJoined ? (
              <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500/15 py-3 text-sm font-semibold text-emerald-300">
                <CheckIcon className="h-5 w-5" /> You&apos;re registered
              </div>
            ) : (
              <Button onClick={openJoin} className="w-full" disabled={tournament.availableSlots <= 0}>
                {tournament.availableSlots <= 0 ? "Sold Out" : "Join Tournament"}
              </Button>
            )}

            <Link
              href="/wallet"
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 py-2.5 text-sm text-white/70 transition hover:border-brand-purple/40"
            >
              <CoinsIcon className="h-4 w-4" /> Manage Wallet
            </Link>

            <p className="text-center text-xs text-white/40">
              {tournament.availableSlots} of {tournament.totalSlots} slots remaining
            </p>
          </div>
        </div>
      </div>

      {/* Join modal */}
      <Modal open={joinOpen} onClose={() => setJoinOpen(false)} title="Select your slot">
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-white/80">In-Game Name</label>
            <input
              className="input-dark"
              value={ign}
              onChange={(e) => setIgn(e.target.value)}
              placeholder="Your in-game name"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-white/80">
              Choose a slot ({tournament.totalSlots} max)
            </label>
            <div className="grid max-h-56 grid-cols-6 gap-2 overflow-y-auto rounded-xl bg-ink-900/50 p-3 [scrollbar-width:thin]">
              {Array.from({ length: tournament.totalSlots }, (_, i) => i + 1).map((s) => {
                const taken = takenSlots.has(s);
                const selected = slot === s;
                return (
                  <button
                    key={s}
                    disabled={taken}
                    onClick={() => setSlot(s)}
                    className={cn(
                      "flex h-9 items-center justify-center rounded-lg text-sm font-medium transition",
                      taken
                        ? "cursor-not-allowed bg-ink-700 text-white/30 line-through"
                        : selected
                          ? "bg-brand-purple text-white"
                          : "bg-ink-800 text-white/70 hover:border hover:border-brand-purple/40",
                    )}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" className="flex-1" onClick={() => setJoinOpen(false)}>
              Cancel
            </Button>
            <Button className="flex-1" loading={loading} onClick={confirmJoin}>
              Confirm Join
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-ink-800/60 p-4">
      <div className={cn("mb-1", accent ? "text-brand-orange-300" : "text-brand-purple-300")}>{icon}</div>
      <p className="text-xs text-white/40">{label}</p>
      <p className="text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-ink-800/50 p-5">
      <h2 className="mb-3 text-lg font-semibold text-white">{title}</h2>
      {children}
    </section>
  );
}
