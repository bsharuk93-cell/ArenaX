import { NextResponse } from "next/server";
import { getTransactions, getWallet } from "@/lib/data/repository";

export async function GET(req: Request) {
  const uid = new URL(req.url).searchParams.get("uid");
  if (!uid) return NextResponse.json({ wallet: null, transactions: [] }, { status: 400 });
  const wallet = await getWallet(uid);
  const transactions = await getTransactions(uid);
  return NextResponse.json({ wallet, transactions });
}
