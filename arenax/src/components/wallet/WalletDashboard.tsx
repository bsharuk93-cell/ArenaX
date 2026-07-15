"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toaster";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Card, EmptyState } from "@/components/ui/Card";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { CoinsIcon, WalletIcon, GiftIcon } from "@/components/ui/icons";
import type { Wallet, WalletTransaction } from "@/types";

export function WalletDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [txns, setTxns] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<null | "deposit" | "withdraw">(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("UPI");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const res = await fetch(`/api/wallet?uid=${user.uid}`);
    const data = await res.json();
    setWallet(data.wallet);
    setTxns(data.transactions || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const submit = async () => {
    const value = Number(amount);
    if (!value || value <= 0) {
      toast("Enter a valid amount", "error");
      return;
    }
    if (modal === "withdraw" && wallet && value > wallet.balance) {
      toast("Insufficient balance", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/wallet/${modal === "deposit" ? "deposit" : "withdraw"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: user!.uid, amount: value, method }),
      });
      if (!res.ok) throw new Error();
      toast(
        modal === "deposit" ? "Deposit request submitted" : "Withdrawal requested",
        "success",
      );
      setModal(null);
      setAmount("");
      await load();
    } catch {
      toast("Request failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="container py-16">
        <EmptyState
          title="Login to access your wallet"
          description="Sign in to view balance, deposit, and withdraw."
          action={
            <Link href="/login" className="rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold">
              Login
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="mb-6 text-2xl font-bold text-white sm:text-3xl">My Wallet</h1>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-ink-800/60" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card glow className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-purple/20 text-brand-purple-300">
              <WalletIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs text-white/50">Balance</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(wallet?.balance ?? 0)}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <CoinsIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs text-white/50">Reward Balance</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(wallet?.rewardBalance ?? 0)}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-orange/20 text-brand-orange-300">
              <GiftIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs text-white/50">Referral Bonus</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(wallet?.referralBonus ?? 0)}</p>
            </div>
          </Card>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <Button onClick={() => setModal("deposit")}>Deposit</Button>
        <Button variant="orange" onClick={() => setModal("withdraw")}>
          Withdraw
        </Button>
        <span className="self-center text-sm text-white/50">
          Referral code: <span className="font-mono text-white">{wallet?.referralCode || "—"}</span>
        </span>
      </div>

      <h2 className="mb-3 mt-8 text-lg font-semibold text-white">Transaction History</h2>
      {txns.length === 0 ? (
        <EmptyState title="No transactions yet" description="Your deposits and withdrawals will appear here." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-ink-900/60 text-white/50">
              <tr>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {txns.map((t) => (
                <tr key={t.id} className="border-t border-white/5">
                  <td className="px-4 py-3 capitalize text-white/80">{t.type}</td>
                  <td className="px-4 py-3 font-semibold text-white">{formatCurrency(t.amount)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        t.status === "approved"
                          ? "text-emerald-300"
                          : t.status === "pending"
                            ? "text-brand-orange-300"
                            : "text-red-300"
                      }
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/50">{formatDateTime(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal === "deposit" ? "Deposit Funds" : "Withdraw Funds"}
      >
        <div className="space-y-4">
          <Input
            label="Amount (₹)"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="100"
          />
          <Input
            label="Method"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            placeholder="UPI / Bank"
          />
          <div className="flex gap-3">
            <Button variant="ghost" className="flex-1" onClick={() => setModal(null)}>
              Cancel
            </Button>
            <Button className="flex-1" loading={submitting} onClick={submit}>
              Submit
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
