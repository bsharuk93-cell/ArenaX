import Link from "next/link";
import type { Tournament } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { TrophyIcon } from "@/components/ui/icons";

export function ResultBoard({ tournaments }: { tournaments: Tournament[] }) {
  if (tournaments.length === 0) {
    return <p className="text-sm text-white/50">No completed tournaments yet.</p>;
  }
  return (
    <div className="space-y-3">
      {tournaments.map((t) => {
        const top = t.results?.[0];
        return (
          <Link
            key={t.id}
            href={`/tournaments/${t.id}`}
            className="flex items-center gap-4 rounded-2xl border border-white/10 bg-ink-800/60 p-4 transition hover:border-brand-purple/30"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-purple/15 text-brand-purple-300">
              <TrophyIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h4 className="truncate font-semibold text-white">{t.name}</h4>
              <p className="text-xs text-white/50">
                {t.categoryNames?.[0]} · Prize {formatCurrency(t.prizePool)}
              </p>
            </div>
            {top ? (
              <div className="text-right">
                <p className="text-sm font-semibold text-brand-orange-300">{top.displayName}</p>
                <p className="text-xs text-white/50">Winner</p>
              </div>
            ) : (
              <span className="text-xs text-white/40">Results pending</span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
