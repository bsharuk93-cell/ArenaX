import Link from "next/link";
import type { Tournament } from "@/types";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { SwordsIcon, WalletIcon, TrophyIcon, MapIcon, UsersIcon, CalendarIcon } from "@/components/ui/icons";

export function TournamentCard({ tournament }: { tournament: Tournament }) {
  const t = tournament;
  const filled = t.totalSlots - t.availableSlots;
  const pct = t.totalSlots ? Math.round((filled / t.totalSlots) * 100) : 0;

  return (
    <Link
      href={`/tournaments/${t.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink-800/70 backdrop-blur transition-all hover:-translate-y-1 hover:border-brand-purple/40 hover:shadow-glow"
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={t.bannerURL || "/banners/placeholder.svg"}
          alt={t.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/20 to-transparent" />
        <div className="absolute left-3 top-3 flex gap-2">
          <StatusBadge status={t.status} />
          {t.featured && (
            <span className="rounded-full bg-brand-orange/90 px-2.5 py-0.5 text-xs font-semibold text-ink-950">
              Featured
            </span>
          )}
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="text-xs font-medium text-white/80">
            {t.categoryNames?.[0] || "Tournament"}
          </span>
          <span className="rounded-full bg-black/50 px-2 py-0.5 text-xs text-white/80 backdrop-blur">
            {t.mode}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-white">{t.name}</h3>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <Stat icon={<WalletIcon className="h-4 w-4" />} label="Entry" value={t.entryFee ? formatCurrency(t.entryFee) : "Free"} />
          <Stat icon={<TrophyIcon className="h-4 w-4" />} label="Prize" value={formatCurrency(t.prizePool)} />
          <Stat icon={<SwordsIcon className="h-4 w-4" />} label="Per Kill" value={formatCurrency(t.perKill)} />
        </div>

        <div className="mt-3 flex items-center gap-3 text-xs text-white/50">
          <span className="inline-flex items-center gap-1">
            <CalendarIcon className="h-3.5 w-3.5" /> {formatDateTime(t.matchDate)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapIcon className="h-3.5 w-3.5" /> {t.map}
          </span>
        </div>

        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-xs text-white/50">
            <span className="inline-flex items-center gap-1">
              <UsersIcon className="h-3.5 w-3.5" /> {t.availableSlots}/{t.totalSlots} slots
            </span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-700">
            <div
              className={cn("h-full rounded-full bg-brand-gradient")}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm font-semibold text-white">{formatCurrency(t.prizePool)}</span>
          <span className="rounded-lg bg-brand-purple/15 px-3 py-1.5 text-xs font-semibold text-brand-purple-200 transition group-hover:bg-brand-purple group-hover:text-white">
            View →
          </span>
        </div>
      </div>
    </Link>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-ink-900/60 px-1 py-2">
      <div className="mx-auto mb-0.5 flex justify-center text-brand-purple-300">{icon}</div>
      <div className="text-[11px] text-white/40">{label}</div>
      <div className="text-[11px] font-semibold text-white">{value}</div>
    </div>
  );
}
