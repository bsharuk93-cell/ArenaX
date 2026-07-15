import { NextResponse } from "next/server";
import { joinTournament, getTournamentById } from "@/lib/data/repository";
import type { JoinedMember } from "@/types";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const body = (await req.json()) as Partial<JoinedMember> & { uid?: string };
    if (!body.uid || !body.displayName) {
      return NextResponse.json({ error: "Missing user information" }, { status: 400 });
    }
    const tournament = await getTournamentById(id);
    if (!tournament) {
      return NextResponse.json({ error: "Tournament not found" }, { status: 404 });
    }
    if (tournament.status !== "upcoming" && tournament.status !== "ongoing") {
      return NextResponse.json({ error: "Registration is closed" }, { status: 400 });
    }
    if (tournament.availableSlots <= 0) {
      return NextResponse.json({ error: "No slots available" }, { status: 400 });
    }
    const member: JoinedMember = {
      uid: body.uid,
      displayName: body.displayName,
      inGameName: body.inGameName,
      slot: body.slot ?? tournament.participants.length + 1,
      joinedAt: Date.now(),
    };
    await joinTournament(id, member);
    return NextResponse.json({ success: true, message: "Joined successfully" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to join";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
