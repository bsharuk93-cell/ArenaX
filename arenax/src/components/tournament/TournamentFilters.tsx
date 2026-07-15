"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Input, Select } from "@/components/ui/Input";
import type { Category } from "@/types";

const statuses: Array<{ value: string; label: string }> = [
  { value: "", label: "All Statuses" },
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "Live" },
  { value: "completed", label: "Completed" },
];

export function TournamentFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const status = params.get("status") || "";
  const category = params.get("category") || "";
  const q = params.get("q") || "";

  const setParam = (key: string, value: string) => {
    const sp = new URLSearchParams(params.toString());
    if (value) sp.set(key, value);
    else sp.delete(key);
    router.push(`/tournaments?${sp.toString()}`);
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-ink-800/60 p-4 md:flex-row md:items-end">
      <div className="flex-1">
        <Input
          placeholder="Search tournaments..."
          defaultValue={q}
          onChange={(e) => setParam("q", e.target.value)}
        />
      </div>
      <div className="md:w-48">
        <Select
          options={[{ value: "", label: "All Categories" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
          value={category}
          onChange={(e) => setParam("category", e.target.value)}
        />
      </div>
      <div className="flex gap-2">
        {statuses.map((s) => {
          const active = status === s.value;
          return (
            <button
              key={s.value}
              onClick={() => setParam("status", s.value)}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition",
                active
                  ? "bg-brand-purple/20 text-white"
                  : "bg-ink-900/60 text-white/60 hover:text-white",
              )}
            >
              {s.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
