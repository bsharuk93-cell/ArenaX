"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toaster";

export function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ displayName: "", email: "", password: "", confirm: "" });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast("Passwords do not match.", "error");
      return;
    }
    setLoading(true);
    try {
      await register(form.email, form.password, form.displayName);
      toast("Account created! Welcome to ArenaX.", "success");
      router.push("/");
    } catch {
      toast("Could not create account. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input label="Display Name" name="displayName" placeholder="Your gamer tag" value={form.displayName} onChange={update("displayName")} required />
      <Input label="Email" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={update("email")} required />
      <Input label="Password" type="password" name="password" placeholder="At least 6 characters" value={form.password} onChange={update("password")} required minLength={6} />
      <Input label="Confirm Password" type="password" name="confirm" placeholder="Repeat password" value={form.confirm} onChange={update("confirm")} required />
      <Button type="submit" loading={loading} className="w-full">
        Create Account
      </Button>
      <p className="text-center text-xs text-white/40">
        By signing up you agree to our Terms & Fair Play policy.
      </p>
    </form>
  );
}
