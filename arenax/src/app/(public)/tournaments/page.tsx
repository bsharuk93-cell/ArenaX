import { getCategories, getTournaments } from "@/lib/data/repository";
import { TournamentFilters } from "@/components/tournament/TournamentFilters";
import { TournamentCard } from "@/components/tournament/TournamentCard";
import { EmptyState } from "@/components/ui/Card";
import { SwordsIcon } from "@/components/ui/icons";

export const dynamic = "force-dynamic";

export const metadata = { title: "Tournaments" };

export default async function TournamentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; category?: string; q?: string; featured?: string }>;
}) {
  const sp = await searchParams;
  const [categories, all] = await Promise.all([getCategories(), getTournaments()]);

  let tournaments = all;
  if (sp.featured) tournaments = tournaments.filter((t) => t.featured);
  if (sp.status) tournaments = tournaments.filter((t) => t.status === sp.status);
  if (sp.category) tournaments = tournaments.filter((t) => t.categoryIds.includes(sp.category!));
  if (sp.q) {
    const q = sp.q.toLowerCase();
    tournaments = tournaments.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.categoryNames || []).some((c) => c.toLowerCase().includes(q)),
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Tournaments</h1>
        <p className="mt-1 text-sm text-white/50">
          {tournaments.length} tournament{tournaments.length !== 1 && "s"} available
        </p>
      </div>

      <TournamentFilters categories={categories} />

      <div className="mt-6">
        {tournaments.length === 0 ? (
          <EmptyState
            title="No tournaments found"
            description="Try adjusting your filters or check back later."
            icon={<SwordsIcon />}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tournaments.map((t) => (
              <TournamentCard key={t.id} tournament={t} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
