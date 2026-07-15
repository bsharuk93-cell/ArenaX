import { notFound } from "next/navigation";
import { getTournamentById } from "@/lib/data/repository";
import { TournamentDetail } from "@/components/tournament/TournamentDetail";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTournamentById(id);
  return { title: t ? t.name : "Tournament" };
}

export default async function TournamentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tournament = await getTournamentById(id);
  if (!tournament) notFound();

  return <TournamentDetail tournament={tournament} />;
}
