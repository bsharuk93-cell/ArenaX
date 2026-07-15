import { getAnnouncements, getCategories, getRecentResults, getTournaments } from "@/lib/data/repository";
import { Hero } from "@/components/home/Hero";
import { CategoryCard } from "@/components/category/CategoryCard";
import { TournamentRow } from "@/components/home/TournamentRow";
import { AnnouncementList } from "@/components/home/AnnouncementList";
import { ResultBoard } from "@/components/home/ResultBoard";
import { SupportSection } from "@/components/home/SupportSection";
import { SectionHeading } from "@/components/ui/Card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, tournaments, announcements, results] = await Promise.all([
    getCategories(),
    getTournaments(),
    getAnnouncements(),
    getRecentResults(6),
  ]);

  const featured = tournaments.filter((t) => t.featured).slice(0, 8);
  const upcoming = tournaments
    .filter((t) => t.status === "upcoming")
    .sort((a, b) => a.matchDate - b.matchDate)
    .slice(0, 8);

  const totalPrize = tournaments.reduce((sum, t) => sum + t.prizePool, 0);
  const totalPlayers = tournaments.reduce((sum, t) => sum + (t.totalSlots - t.availableSlots), 0);

  const sections = categories
    .map((cat) => ({
      category: cat,
      items: tournaments.filter((t) => t.categoryIds.includes(cat.id)).slice(0, 4),
    }))
    .filter((s) => s.items.length > 0)
    .slice(0, 6);

  return (
    <>
      <Hero
        totalTournaments={tournaments.length}
        totalPlayers={totalPlayers}
        totalPrize={totalPrize}
      />

      <section className="container py-8">
        <SectionHeading title="Browse by Category" subtitle="Find the perfect match for your playstyle" />
        <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
          {categories.map((c) => (
            <CategoryCard key={c.id} category={c} />
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <TournamentRow
          title="Featured Tournaments"
          subtitle="Hand-picked battles with the biggest prize pools"
          tournaments={featured}
          viewAllHref="/tournaments?featured=1"
        />
      )}

      {upcoming.length > 0 && (
        <TournamentRow
          title="Upcoming Matches"
          subtitle="Register before slots fill up"
          tournaments={upcoming}
          viewAllHref="/tournaments?status=upcoming"
        />
      )}

      {sections.map((s) => {
        const title = s.category.icon
          ? `${s.category.icon} ${s.category.name}`
          : s.category.name;
        return (
          <TournamentRow
            key={s.category.id}
            title={title}
            tournaments={s.items}
            viewAllHref={`/categories/${s.category.slug}`}
          />
        );
      })}

      <section className="container grid gap-8 py-8 lg:grid-cols-2">
        <div>
          <SectionHeading title="Latest Results" subtitle="Recent winners and payouts" />
          <ResultBoard tournaments={results} />
        </div>
        <div id="announcements">
          <SectionHeading title="Announcements" subtitle="Updates from the ArenaX team" />
          <AnnouncementList announcements={announcements} />
        </div>
      </section>

      <SupportSection />
    </>
  );
}
