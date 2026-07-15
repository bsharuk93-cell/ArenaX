import { getLeaderboard } from "@/lib/data/repository";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/StatusBadge";
import { TrophyIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Leaderboard" };

const ranks = [
  "bg-yellow-400/20 text-yellow-300",
  "bg-ink-400/30 text-white",
  "bg-amber-700/30 text-amber-400",
];

export default async function LeaderboardPage() {
  const stats = await getLeaderboard(20);

  return (
    <div className="container max-w-3xl py-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-orange/20 text-brand-orange-300">
          <TrophyIcon className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Leaderboard</h1>
          <p className="text-sm text-white/50">Top players by points</p>
        </div>
      </div>

      <Card padded={false} className="overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-ink-900/60 text-white/50">
            <tr>
              <th className="px-4 py-3 font-medium">#</th>
              <th className="px-4 py-3 font-medium">Player</th>
              <th className="px-4 py-3 text-center font-medium">Played</th>
              <th className="px-4 py-3 text-center font-medium">Wins</th>
              <th className="px-4 py-3 text-center font-medium">Kills</th>
              <th className="px-4 py-3 text-right font-medium">Points</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((s, i) => (
              <tr key={s.uid} className="border-t border-white/5">
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold",
                      i < 3 ? ranks[i] : "bg-ink-700 text-white/60",
                    )}
                  >
                    {i + 1}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.displayName} size={32} />
                    <span className="font-medium text-white">{s.displayName}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-center text-white/70">{s.played}</td>
                <td className="px-4 py-3 text-center text-emerald-300">{s.wins}</td>
                <td className="px-4 py-3 text-center text-brand-orange-300">{s.kills}</td>
                <td className="px-4 py-3 text-right font-bold text-white">{s.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
