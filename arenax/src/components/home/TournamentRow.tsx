import Link from "next/link";
import type { Tournament } from "@/types";
import { TournamentCard } from "@/components/tournament/TournamentCard";
import { SectionHeading } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/Card";
import { SwordsIcon } from "@/components/ui/icons";

export function TournamentRow({
  title,
  subtitle,
  tournaments,
  viewAllHref,
  emptyText = "No tournaments available right now.",
}: {
  title: string;
  subtitle?: string;
  tournaments: Tournament[];
  viewAllHref?: string;
  emptyText?: string;
}) {
  return (
    <section className="container py-8">
      <SectionHeading
        title={title}
        subtitle={subtitle}
        action={
          viewAllHref ? (
            <Link href={viewAllHref} className="text-sm font-medium text-brand-purple-300 hover:underline">
              View all →
            </Link>
          ) : undefined
        }
      />
      {tournaments.length === 0 ? (
        <EmptyState title="Nothing here yet" description={emptyText} icon={<SwordsIcon />} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tournaments.map((t) => (
            <TournamentCard key={t.id} tournament={t} />
          ))}
        </div>
      )}
    </section>
  );
}
