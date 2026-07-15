"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toaster";
import { Button } from "@/components/ui/Button";
import { Card, EmptyState } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/StatusBadge";
import { CheckIcon } from "@/components/ui/icons";

export function ProfilePage() {
  const { user, updateUserProfile } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({ displayName: "", inGameName: "", phone: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        displayName: user.displayName || "",
        inGameName: user.inGameName || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="container py-16">
        <EmptyState
          title="Login to view your profile"
          action={
            <Link href="/login" className="rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold">
              Login
            </Link>
          }
        />
      </div>
    );
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile(form);
      toast("Profile updated", "success");
    } catch {
      toast("Update failed", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container max-w-2xl py-8">
      <h1 className="mb-6 text-2xl font-bold text-white sm:text-3xl">Profile</h1>

      <Card className="mb-5 flex items-center gap-4">
        <Avatar name={user.displayName} src={user.photoURL} size={64} />
        <div>
          <h2 className="text-lg font-semibold text-white">{user.displayName}</h2>
          <p className="text-sm text-white/50">{user.email}</p>
          <span
            className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
              user.role === "admin"
                ? "bg-brand-orange/20 text-brand-orange-300"
                : "bg-brand-purple/20 text-brand-purple-200"
            }`}
          >
            {user.role === "admin" ? "Administrator" : "Player"}
          </span>
        </div>
      </Card>

      <Card>
        <form onSubmit={save} className="space-y-4">
          <Input
            label="Display Name"
            value={form.displayName}
            onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
          />
          <Input
            label="In-Game Name"
            value={form.inGameName}
            onChange={(e) => setForm((f) => ({ ...f, inGameName: e.target.value }))}
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          />
          <Button type="submit" loading={saving}>
            <CheckIcon className="h-4 w-4" /> Save Changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
