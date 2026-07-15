"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/StatusBadge";
import {
  BellIcon,
  CloseIcon,
  GridIcon,
  HomeIcon,
  LogoutIcon,
  MenuIcon,
  SwordsIcon,
  TrophyIcon,
  UserIcon,
  WalletIcon,
} from "@/components/ui/icons";

const navLinks = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/tournaments", label: "Tournaments", icon: SwordsIcon },
  { href: "/leaderboard", label: "Leaderboard", icon: TrophyIcon },
  { href: "/wallet", label: "Wallet", icon: WalletIcon },
  { href: "/support", label: "Support", icon: GridIcon },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAdmin, logout, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    if (!user) return;
    fetch(`/api/notifications?uid=${user.uid}`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setUnread((d.items || []).filter((n: { read: boolean }) => !n.read).length))
      .catch(() => undefined);
  }, [user]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/80 backdrop-blur-xl">
      <nav className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/logo.svg" alt="ArenaX" className="h-8 w-auto" />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition",
                pathname === l.href
                  ? "bg-brand-purple/15 text-white"
                  : "text-white/60 hover:bg-white/5 hover:text-white",
              )}
            >
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin"
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition",
                pathname.startsWith("/admin")
                  ? "bg-brand-orange/15 text-brand-orange-300"
                  : "text-brand-orange-300/80 hover:bg-white/5",
              )}
            >
              Admin
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          {loading ? (
            <span className="h-8 w-20 animate-pulse rounded-lg bg-white/5" />
          ) : user ? (
            <>
              <Link
                href="/notifications"
                className="relative rounded-lg p-2 text-white/70 transition hover:bg-white/5 hover:text-white"
                aria-label="Notifications"
              >
                <BellIcon />
                {unread > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-orange px-1 text-[10px] font-bold text-ink-950">
                    {unread}
                  </span>
                )}
              </Link>
              <div className="relative">
                <button
                  onClick={() => setMenu((m) => !m)}
                  className="flex items-center gap-2 rounded-full border border-white/10 p-0.5 pr-2 transition hover:border-brand-purple/40"
                >
                  <Avatar name={user.displayName} src={user.photoURL} size={32} />
                  <span className="hidden text-sm font-medium text-white sm:block">
                    {user.displayName.split(" ")[0]}
                  </span>
                </button>
                {menu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
                    <div className="absolute right-0 z-20 mt-2 w-56 animate-fade-up overflow-hidden rounded-2xl border border-white/10 bg-ink-800 shadow-card">
                      <div className="border-b border-white/10 px-4 py-3">
                        <p className="truncate text-sm font-semibold text-white">{user.displayName}</p>
                        <p className="truncate text-xs text-white/50">{user.email}</p>
                      </div>
                      {[
                        { href: "/profile", label: "Profile", icon: UserIcon },
                        { href: "/my-matches", label: "My Matches", icon: SwordsIcon },
                        { href: "/wallet", label: "Wallet", icon: WalletIcon },
                        { href: "/notifications", label: "Notifications", icon: BellIcon },
                        ...(isAdmin
                          ? [{ href: "/admin", label: "Admin Panel", icon: GridIcon }]
                          : []),
                      ].map((l) => (
                        <Link
                          key={l.href}
                          href={l.href}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 transition hover:bg-white/5"
                        >
                          <l.icon className="h-4 w-4" /> {l.label}
                        </Link>
                      ))}
                      <button
                        onClick={() => {
                          logout();
                          router.push("/");
                        }}
                        className="flex w-full items-center gap-3 border-t border-white/10 px-4 py-2.5 text-sm text-red-300 transition hover:bg-red-500/10"
                      >
                        <LogoutIcon className="h-4 w-4" /> Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-white/80 transition hover:text-white sm:block"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-brand-gradient px-4 py-2 text-sm font-semibold text-white shadow-glow transition hover:opacity-90"
              >
                Sign Up
              </Link>
            </>
          )}

          <button
            className="rounded-lg p-2 text-white md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-ink-900 md:hidden">
          <div className="container flex flex-col py-3">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-white/80"
              >
                <l.icon className="h-4 w-4" /> {l.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-brand-orange-300"
              >
                <GridIcon className="h-4 w-4" /> Admin Panel
              </Link>
            )}
            {!user && (
              <>
                <Link href="/login" className="px-3 py-3 text-sm text-white/80">
                  Login
                </Link>
                <Link
                  href="/register"
                  className="m-2 rounded-xl bg-brand-gradient px-4 py-3 text-center text-sm font-semibold"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
