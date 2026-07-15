import { cn, initials } from "@/lib/utils";
import type { TournamentStatus } from "@/types";

const statusMap: Record<TournamentStatus, { label: string; tone: string }> = {
  upcoming: { label: "Upcoming", tone: "bg-sky-500/15 text-sky-300" },
  ongoing: { label: "Live", tone: "bg-emerald-500/15 text-emerald-300" },
  completed: { label: "Completed", tone: "bg-ink-600 text-white/60" },
  cancelled: { label: "Cancelled", tone: "bg-red-500/15 text-red-300" },
};

export function StatusBadge({ status, className }: { status: TournamentStatus; className?: string }) {
  const s = statusMap[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        s.tone,
        className,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "ongoing" ? "animate-pulse-glow bg-emerald-400" : "bg-current opacity-70",
        )}
      />
      {s.label}
    </span>
  );
}

export function Avatar({
  name,
  src,
  size = 36,
  className,
}: {
  name?: string;
  src?: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-gradient font-semibold text-white",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name || "user"} className="h-full w-full object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  );
}
