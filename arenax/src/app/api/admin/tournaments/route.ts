import { NextResponse } from "next/server";
import { createTournament, getTournaments } from "@/lib/data/repository";
import { slugify } from "@/lib/utils";
import type { Tournament } from "@/types";

export async function GET() {
  const tournaments = await getTournaments();
  return NextResponse.json({ tournaments });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<Tournament>;
    if (!body.name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

    const now = Date.now();
    const data = {
      name: body.name,
      slug: slugify(body.name) + "-" + Math.random().toString(36).slice(2, 6),
      bannerURL: body.bannerURL || "/banners/placeholder.svg",
      categoryIds: body.categoryIds || [],
      categoryNames: body.categoryNames || [],
      description: body.description || "",
      rules: body.rules || "",
      terms: body.terms || "",
      entryFee: Number(body.entryFee) || 0,
      prizePool: Number(body.prizePool) || 0,
      perKill: Number(body.perKill) || 0,
      totalSlots: Number(body.totalSlots) || 48,
      availableSlots: Number(body.availableSlots ?? body.totalSlots ?? 48),
      matchDate: Number(body.matchDate) || now,
      mode: body.mode || "solo",
      map: body.map || "Bermuda",
      status: body.status || "upcoming",
      featured: Boolean(body.featured),
      roomId: body.roomId,
      roomPassword: body.roomPassword,
      revealRoom: Boolean(body.revealRoom),
      results: body.results || [],
      participants: body.participants || [],
      createdAt: now,
      updatedAt: now,
    };
    const id = await createTournament(data as Omit<Tournament, "id">);
    return NextResponse.json({ success: true, id });
  } catch {
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}
