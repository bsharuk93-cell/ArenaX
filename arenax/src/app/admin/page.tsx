import Link from "next/link";
import { getAdminStats, getTournaments } from "@/lib/data/repository";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { ChartIcon, SwordsIcon, TrophyIcon, UsersIcon, WalletIcon, CoinsIcon } from "@/components/ui/icons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin Dashboard" };

export default async function AdminDashboardPage() {
  const [stats, tournaments] = await Promise.all([getAdminStats(), getTournaments()]);
  const recent = [...tournaments]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6);

  const cards = [
    { label: "Total Users", value: stats.totalUsers, icon: UsersIcon, tone: "purple" },
    { label: "Total Tournaments", value: stats.totalTournaments, icon: SwordsIcon, tone: "orange" },
    { label: "Active", value: stats.activeTournaments, icon: TrophyIcon, tone: "green" },
    { label: "Completed", value: stats.completedTournaments, icon: ChartIcon, tone: "blue" },
    { label: "Pending Deposits", value: stats.pendingDeposits, icon: WalletIcon, tone: "gray" },
    { label: "Pending Withdrawals", value: stats.pendingWithdrawals, icon: CoinsIcon, tone: "gray" },
  ];

  const tones: Record<string, string> = {
    purple: "bg-brand-purple/20 text-brand-purple-300",
    orange: "bg-brand-orange/20 text-brand-orange-300",
    green: "bg-emerald-500/15 text-emerald-300",
    blue: "bg-sky-500/15 text-sky-300",
    gray: "bg-ink-600 text-white/60",
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Dashboard</h1>
          <p className="text-sm text-white/50">Platform overview</p>
        </div>
        <Link
          href="/admin/tournaments"
          className="rounded-xl bg-brand-gradient px-4 py-2 text-sm font-semibold text-white shadow-glow"
        >
          Manage Tournaments
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map((c) => (
          <Card key={c.label} className="flex items-center gap-4">
            <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${tones[c.tone]}`}>
              <c.icon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-2xl font-bold text-white">{c.value}</p>
              <p className="text-xs text-white/50">{c.label}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
        </div>
        <div className="space-y-2">
          {recent.map((t) => (
            <Link
              key={t.id}
              href={`/admin/tournaments`}
              className="flex items-center gap-3 rounded-xl bg-ink-900/50 p-3 transition hover:bg-ink-900"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{t.name}</p>
                <p className="text-xs text-white/50">
                  {t.categoryNames?.[0]} · {formatDateTime(t.matchDate)}
                </p>
              </div>
              <StatusBadge status={t.status} />
              <span className="text-sm font-semibold text-white">{formatCurrency(t.prizePool)}</span>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
