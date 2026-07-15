import type { Announcement } from "@/types";
import { relativeTime } from "@/lib/utils";
import { BellIcon } from "@/components/ui/icons";

export function AnnouncementList({ announcements }: { announcements: Announcement[] }) {
  if (announcements.length === 0) {
    return <p className="text-sm text-white/50">No announcements yet.</p>;
  }
  return (
    <div className="space-y-3">
      {announcements.map((a) => (
        <div
          key={a.id}
          className="rounded-2xl border border-white/10 bg-ink-800/60 p-4 transition hover:border-brand-purple/30"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-purple/15 text-brand-purple-300">
              <BellIcon className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-white">{a.title}</h4>
                {a.pinned && (
                  <span className="rounded-full bg-brand-orange/15 px-2 py-0.5 text-[10px] font-semibold text-brand-orange-300">
                    Pinned
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-white/60">{a.body}</p>
              <p className="mt-2 text-xs text-white/40">{relativeTime(a.createdAt)}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
