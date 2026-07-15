import Link from "next/link";
import { SwordsIcon, TrophyIcon, UsersIcon, FlameIcon } from "@/components/ui/icons";

export function Hero({
  totalTournaments,
  totalPlayers,
  totalPrize,
}: {
  totalTournaments: number;
  totalPlayers: number;
  totalPrize: number;
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="absolute -left-32 top-0 h-72 w-72 rounded-full bg-brand-purple/30 blur-3xl" />
      <div className="absolute -right-20 top-10 h-72 w-72 rounded-full bg-brand-orange/20 blur-3xl" />
      <div className="container relative py-14 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-purple/30 bg-brand-purple/10 px-3 py-1 text-xs font-medium text-brand-purple-200">
            <FlameIcon className="h-3.5 w-3.5" /> Battle Royale Esports, Reimagined
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Compete in <span className="gradient-text">ArenaX</span> Tournaments
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/60 sm:text-lg">
            Join Solo, Duo, and Squad battles with real prize pools. Track your stats, climb the
            leaderboard, and win big.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/tournaments"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:opacity-90"
            >
              <SwordsIcon className="h-4 w-4" /> Browse Tournaments
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:border-brand-purple/40"
            >
              Create Account
            </Link>
          </div>

          <div className="mx-auto mt-12 grid max-w-2xl grid-cols-3 gap-4">
            <HeroStat value={totalTournaments.toString()} label="Live Tourneys" icon={<SwordsIcon className="h-5 w-5" />} />
            <HeroStat value={totalPlayers.toString()} label="Players" icon={<UsersIcon className="h-5 w-5" />} />
            <HeroStat value={`₹${(totalPrize / 1000).toFixed(0)}K`} label="Prize Pool" icon={<TrophyIcon className="h-5 w-5" />} />
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroStat({ value, label, icon }: { value: string; label: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-ink-800/60 px-4 py-5 backdrop-blur">
      <div className="mx-auto mb-1 flex justify-center text-brand-orange-300">{icon}</div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-xs text-white/50">{label}</div>
    </div>
  );
}
