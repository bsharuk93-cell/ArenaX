"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toaster";

export function ForgotPasswordForm() {
  const { sendPasswordReset } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
      toast("Reset link sent to your email.", "success");
    } catch {
      toast("Could not send reset email.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input
        label="Email"
        type="email"
        name="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      {sent && (
        <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
          If an account exists for {email}, a reset link is on the way.
        </p>
      )}
      <Button type="submit" loading={loading} className="w-full">
        Send Reset Link
      </Button>
      <p className="text-center text-xs text-white/40">
        <Link href="/login" className="text-brand-purple-300 hover:underline">
          Back to login
        </Link>
      </p>
    </form>
  );
}
