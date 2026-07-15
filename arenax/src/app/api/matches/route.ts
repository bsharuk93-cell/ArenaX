import { NextResponse } from "next/server";
import { getTournaments } from "@/lib/data/repository";

export async function GET(req: Request) {
  const uid = new URL(req.url).searchParams.get("uid");
  if (!uid) return NextResponse.json({ tournaments: [] }, { status: 400 });
  const all = await getTournaments();
  const tournaments = all
    .filter((t) => t.participants.some((p) => p.uid === uid))
    .map((t) => ({
      id: t.id,
      name: t.name,
      status: t.status,
      matchDate: t.matchDate,
      prizePool: t.prizePool,
      mode: t.mode,
      map: t.map,
      slot: t.participants.find((p) => p.uid === uid)?.slot ?? null,
    }));
  return NextResponse.json({ tournaments });
}
