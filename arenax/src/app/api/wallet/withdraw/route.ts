import { NextResponse } from "next/server";
import { createTransaction, getWallet, updateWallet } from "@/lib/data/repository";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { uid: string; amount: number; method?: string };
    if (!body.uid || !body.amount || body.amount <= 0) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    const wallet = await getWallet(body.uid);
    if (!wallet) return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    if (body.amount > wallet.balance) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }
    await createTransaction(body.uid, {
      type: "withdrawal",
      amount: body.amount,
      status: "pending",
      method: body.method || "UPI",
      note: "Withdrawal request",
    });
    await updateWallet(body.uid, { balance: wallet.balance - body.amount });
    return NextResponse.json({ success: true, message: "Withdrawal requested" });
  } catch {
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}
