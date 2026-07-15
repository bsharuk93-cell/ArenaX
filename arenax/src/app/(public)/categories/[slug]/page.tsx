import { notFound } from "next/navigation";
import { getCategories, getTournaments } from "@/lib/data/repository";
import { TournamentCard } from "@/components/tournament/TournamentCard";
import { EmptyState } from "@/components/ui/Card";
import { SwordsIcon } from "@/components/ui/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === slug);
  return { title: cat ? cat.name : "Category" };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const tournaments = (await getTournaments()).filter((t) => t.categoryIds.includes(category.id));

  return (
    <div className="container py-8">
      <div
        className="mb-6 flex items-center gap-4 rounded-2xl border border-white/10 bg-ink-800/60 p-5"
        style={{ background: `linear-gradient(90deg, ${category.color || "#7C3AED"}22, transparent)` }}
      >
        <span
          className="flex h-14 w-14 items-center justify-center rounded-2xl text-3xl"
          style={{ backgroundColor: `${category.color || "#7C3AED"}22` }}
        >
          {category.icon || "🎮"}
        </span>
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{category.name}</h1>
          {category.description && (
            <p className="mt-1 text-sm text-white/50">{category.description}</p>
          )}
          <p className="mt-1 text-xs text-white/40">{tournaments.length} tournaments</p>
        </div>
      </div>

      {tournaments.length === 0 ? (
        <EmptyState
          title="No tournaments in this category yet"
          description="New matches are added daily. Check back soon."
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
  );
}
