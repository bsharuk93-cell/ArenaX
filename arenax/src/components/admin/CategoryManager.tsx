"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toaster";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { cn, slugify } from "@/lib/utils";
import { PlusIcon, TrashIcon } from "@/components/ui/icons";
import type { Category } from "@/types";

const colors = ["#7C3AED", "#FF7A18", "#22D3EE", "#F43F5E", "#34D399", "#FBBF24", "#60A5FA", "#E879F9"];

export function CategoryManager() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Category> | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/categories").then((r) => r.json());
    setCategories((res.categories || []).sort((a: Category, b: Category) => a.order - b.order));
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    if (!editing?.name) {
      toast("Name is required", "error");
      return;
    }
    setBusy(true);
    try {
      const payload: Category = {
        id: editing.id || "cat-" + Math.random().toString(36).slice(2, 8),
        name: editing.name,
        slug: editing.slug || slugify(editing.name),
        description: editing.description,
        icon: editing.icon || "🎮",
        color: editing.color || "#7C3AED",
        hidden: Boolean(editing.hidden),
        order: Number(editing.order) || 99,
        createdAt: editing.createdAt || Date.now(),
      };
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
      toast("Category saved", "success");
      setEditing(null);
      await load();
    } catch {
      toast("Save failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    toast("Category deleted", "info");
    await load();
  };

  const toggleHide = async (c: Category) => {
    await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...c, hidden: !c.hidden }),
    });
    await load();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Categories</h1>
          <p className="text-sm text-white/50">Manage how tournaments are grouped</p>
        </div>
        <Button onClick={() => setEditing({ name: "", icon: "🎮", color: "#7C3AED", order: 99 })}>
          <PlusIcon className="h-4 w-4" /> New Category
        </Button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl bg-ink-800/60" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {categories.map((c, i) => (
            <div key={c.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-ink-800/60 p-4">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl text-xl"
                style={{ backgroundColor: `${c.color || "#7C3AED"}22` }}
              >
                {c.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-white">
                  {c.name} <span className="text-xs text-white/30">/ {c.slug}</span>
                </p>
                <p className="text-xs text-white/50">{c.description || "No description"}</p>
              </div>
              <span className="text-xs text-white/40">#{i + 1}</span>
              {c.hidden && (
                <span className="rounded-full bg-ink-600 px-2 py-0.5 text-[10px] text-white/60">Hidden</span>
              )}
              <Button size="sm" variant="outline" onClick={() => toggleHide(c)}>
                {c.hidden ? "Show" : "Hide"}
              </Button>
              <Button size="sm" variant="orange" onClick={() => setEditing(c)}>
                Edit
              </Button>
              <Button size="sm" variant="danger" onClick={() => remove(c.id)}>
                <TrashIcon className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing?.id ? "Edit Category" : "New Category"}>
        {editing && (
          <div className="space-y-3">
            <Input label="Name" value={editing.name || ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Icon (emoji)" value={editing.icon || ""} onChange={(e) => setEditing({ ...editing, icon: e.target.value })} />
              <Input label="Order" type="number" value={String(editing.order ?? 99)} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
            </div>
            <Input label="Description" value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            <div>
              <p className="mb-1.5 text-sm font-medium text-white/80">Color</p>
              <div className="flex flex-wrap gap-2">
                {colors.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setEditing({ ...editing, color: col })}
                    className={cn(
                      "h-8 w-8 rounded-lg border-2",
                      editing.color === col ? "border-white" : "border-transparent",
                    )}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-white/80">
              <input
                type="checkbox"
                checked={Boolean(editing.hidden)}
                onChange={(e) => setEditing({ ...editing, hidden: e.target.checked })}
              />
              Hidden from public
            </label>
            <div className="flex gap-3 pt-2">
              <Button variant="ghost" className="flex-1" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button className="flex-1" loading={busy} onClick={save}>
                Save
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
