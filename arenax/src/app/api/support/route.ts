import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
    };
    if (!body.email || !body.message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    // In production, forward to support email / create a Firestore ticket.
    return NextResponse.json({ success: true, message: "Ticket created" });
  } catch {
    return NextResponse.json({ error: "Failed to send" }, { status: 500 });
  }
}
