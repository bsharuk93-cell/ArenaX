import Link from "next/link";

const footerLinks: Array<{ title: string; items: Array<{ label: string; href: string }> }> = [
  {
    title: "Play",
    items: [
      { label: "Tournaments", href: "/tournaments" },
      { label: "Leaderboard", href: "/leaderboard" },
      { label: "My Matches", href: "/my-matches" },
      { label: "Wallet", href: "/wallet" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "About", href: "/support" },
      { label: "Support", href: "/support" },
      { label: "Contact", href: "/support" },
      { label: "Announcements", href: "/#announcements" },
    ],
  },
  {
    title: "Legal",
    items: [
      { label: "Terms", href: "/support" },
      { label: "Privacy", href: "/support" },
      { label: "Fair Play", href: "/support" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-ink-950">
      <div className="container grid gap-10 py-12 md:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/logo.svg" alt="ArenaX" className="h-8 w-auto" />
          </Link>
          <p className="mt-4 max-w-xs text-sm text-white/50">
            ArenaX is an independent tournament platform for battle royale esports. Compete,
            win, and climb the ranks.
          </p>
          <p className="mt-4 text-xs text-white/30">© {new Date().getFullYear()} ArenaX. All rights reserved.</p>
        </div>
        {footerLinks.map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold text-white">{col.title}</h4>
            <ul className="mt-4 space-y-2">
              {col.items.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-white/50 transition hover:text-brand-purple-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 py-4">
        <p className="container text-center text-xs text-white/30">
          ArenaX is not affiliated with any game publisher. All trademarks belong to their
          respective owners.
        </p>
      </div>
    </footer>
  );
}
