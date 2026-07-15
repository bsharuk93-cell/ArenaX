"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import {
  ChartIcon,
  GridIcon,
  HomeIcon,
  LogoutIcon,
  SwordsIcon,
  TrophyIcon,
  WalletIcon,
} from "@/components/ui/icons";

const nav = [
  { href: "/admin", label: "Dashboard", icon: ChartIcon },
  { href: "/admin/tournaments", label: "Tournaments", icon: SwordsIcon },
  { href: "/admin/categories", label: "Categories", icon: GridIcon },
  { href: "/admin/wallet", label: "Payments", icon: WalletIcon },
  { href: "/leaderboard", label: "Leaderboard", icon: TrophyIcon },
  { href: "/", label: "View Site", icon: HomeIcon },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-brand-purple-400" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-2xl font-bold text-white">Admin access required</h1>
        <p className="text-sm text-white/50">
          You need administrator privileges to view this page.
        </p>
        <Link href="/login" className="rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold">
          Back to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-ink-950">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-white/10 bg-ink-900 p-4 md:flex">
        <Link href="/admin" className="mb-6 flex items-center gap-2 px-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/logo.svg" alt="ArenaX" className="h-8 w-auto" />
        </Link>
        <nav className="flex-1 space-y-1">
          {nav.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                pathname === l.href
                  ? "bg-brand-purple/15 text-white"
                  : "text-white/60 hover:bg-white/5 hover:text-white",
              )}
            >
              <l.icon className="h-4 w-4" />
              {l.label}
            </Link>
          ))}
        </nav>
        <button
          onClick={() => {
            logout();
            router.push("/");
          }}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/10"
        >
          <LogoutIcon className="h-4 w-4" /> Logout
        </button>
      </aside>

      <div className="flex-1 md:ml-60">
        <header className="flex items-center justify-between border-b border-white/10 bg-ink-900/60 px-4 py-3 md:px-8">
          <div className="md:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/logo.svg" alt="ArenaX" className="h-7 w-auto" />
          </div>
          <p className="text-sm text-white/50">Welcome, {user.displayName}</p>
          <Link href="/" className="text-sm text-brand-purple-300 hover:underline">
            View Site
          </Link>
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
