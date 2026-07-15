import { NextResponse } from "next/server";
import {
  createTransaction,
  getWallet,
  updateWallet,
} from "@/lib/data/repository";

async function handle(
  req: Request,
  type: "deposit" | "withdrawal",
) {
  try {
    const body = (await req.json()) as {
      uid: string;
      amount: number;
      method?: string;
    };
    if (!body.uid || !body.amount || body.amount <= 0) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    const wallet = await getWallet(body.uid);
    if (!wallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }
    if (type === "withdrawal" && body.amount > wallet.balance) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }
    await createTransaction(body.uid, {
      type,
      amount: body.amount,
      status: "pending",
      method: body.method || "UPI",
      note: type === "deposit" ? "Deposit request" : "Withdrawal request",
    });
    if (type === "withdrawal") {
      await updateWallet(body.uid, { balance: wallet.balance - body.amount });
    }
    return NextResponse.json({ success: true, message: "Request submitted" });
  } catch {
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  return handle(req, "deposit");
}
