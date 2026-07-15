import Link from "next/link";
import type { Category } from "@/types";
import { cn } from "@/lib/utils";

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex min-w-[140px] flex-col items-center gap-2 rounded-2xl border border-white/10 bg-ink-800/70 px-4 py-4 text-center transition-all hover:-translate-y-1 hover:border-brand-purple/40 hover:shadow-glow"
    >
      <span
        className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
        style={{ backgroundColor: `${category.color || "#7C3AED"}22` }}
      >
        {category.icon || "🎮"}
      </span>
      <span className="text-sm font-semibold text-white">{category.name}</span>
    </Link>
  );
}

export function CategoryPill({
  category,
  active,
}: {
  category: Category;
  active?: boolean;
}) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
        active
          ? "border-brand-purple/50 bg-brand-purple/15 text-white"
          : "border-white/10 bg-ink-800/60 text-white/70 hover:border-brand-purple/40 hover:text-white",
      )}
    >
      <span>{category.icon || "🎮"}</span>
      {category.name}
    </Link>
  );
}
