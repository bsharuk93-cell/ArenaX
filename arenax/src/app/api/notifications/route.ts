import { NextResponse } from "next/server";
import { getNotifications, markNotificationRead } from "@/lib/data/repository";

export async function GET(req: Request) {
  const uid = new URL(req.url).searchParams.get("uid");
  if (!uid) return NextResponse.json({ items: [] });
  const items = await getNotifications(uid);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { uid: string; id: string };
    if (!body.uid || !body.id) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    await markNotificationRead(body.uid, body.id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
