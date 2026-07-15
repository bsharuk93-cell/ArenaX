"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toaster";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input, Textarea, Select } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";
import { PlusIcon, TrashIcon, TrophyIcon } from "@/components/ui/icons";
import type { Category, Tournament, TournamentMode, TournamentStatus } from "@/types";

const modes: TournamentMode[] = ["solo", "duo", "squad", "cs_ranked"];
const statuses: TournamentStatus[] = ["upcoming", "ongoing", "completed", "cancelled"];

interface FormState {
  id?: string;
  name: string;
  categoryIds: string[];
  entryFee: string;
  prizePool: string;
  perKill: string;
  totalSlots: string;
  availableSlots: string;
  matchDate: string;
  mode: TournamentMode;
  map: string;
  status: TournamentStatus;
  featured: boolean;
  bannerURL: string;
  roomId: string;
  roomPassword: string;
  revealRoom: boolean;
  description: string;
  rules: string;
  terms: string;
}

const emptyForm: FormState = {
  name: "",
  categoryIds: [],
  entryFee: "0",
  prizePool: "0",
  perKill: "0",
  totalSlots: "48",
  availableSlots: "48",
  matchDate: "",
  mode: "solo",
  map: "Bermuda",
  status: "upcoming",
  featured: false,
  bannerURL: "",
  roomId: "",
  roomPassword: "",
  revealRoom: false,
  description: "",
  rules: "",
  terms: "",
};

export function TournamentManager() {
  const { toast } = useToast();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<FormState | null>(null);
  const [busy, setBusy] = useState(false);
  const [resultsFor, setResultsFor] = useState<Tournament | null>(null);

  const load = async () => {
    setLoading(true);
    const [t, c] = await Promise.all([
      fetch("/api/admin/tournaments").then((r) => r.json()),
      fetch("/api/admin/categories").then((r) => r.json()),
    ]);
    setTournaments(t.tournaments || []);
    setCategories(c.categories || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openNew = () => setEditing(emptyForm);
  const openEdit = (t: Tournament) => {
    setEditing({
      id: t.id,
      name: t.name,
      categoryIds: t.categoryIds,
      entryFee: String(t.entryFee),
      prizePool: String(t.prizePool),
      perKill: String(t.perKill),
      totalSlots: String(t.totalSlots),
      availableSlots: String(t.availableSlots),
      matchDate: new Date(t.matchDate).toISOString().slice(0, 16),
      mode: t.mode,
      map: t.map,
      status: t.status,
      featured: !!t.featured,
      bannerURL: t.bannerURL || "",
      roomId: t.roomId || "",
      roomPassword: t.roomPassword || "",
      revealRoom: !!t.revealRoom,
      description: t.description || "",
      rules: t.rules || "",
      terms: t.terms || "",
    });
  };

  const save = async () => {
    if (!editing) return;
    setBusy(true);
    try {
      const payload = {
        name: editing.name,
        categoryIds: editing.categoryIds,
        categoryNames: categories
          .filter((c) => editing.categoryIds.includes(c.id))
          .map((c) => c.name),
        entryFee: Number(editing.entryFee),
        prizePool: Number(editing.prizePool),
        perKill: Number(editing.perKill),
        totalSlots: Number(editing.totalSlots),
        availableSlots: Number(editing.availableSlots),
        matchDate: editing.matchDate ? new Date(editing.matchDate).getTime() : Date.now(),
        mode: editing.mode,
        map: editing.map,
        status: editing.status,
        featured: editing.featured,
        bannerURL: editing.bannerURL || "/banners/placeholder.svg",
        roomId: editing.roomId,
        roomPassword: editing.roomPassword,
        revealRoom: editing.revealRoom,
        description: editing.description,
        rules: editing.rules,
        terms: editing.terms,
      };
      const res = editing.id
        ? await fetch(`/api/admin/tournaments/${editing.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/admin/tournaments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      if (!res.ok) throw new Error();
      toast(editing.id ? "Tournament updated" : "Tournament created", "success");
      setEditing(null);
      await load();
    } catch {
      toast("Save failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this tournament?")) return;
    await fetch(`/api/admin/tournaments/${id}`, { method: "DELETE" });
    toast("Tournament deleted", "info");
    await load();
  };

  const toggleCat = (id: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      categoryIds: editing.categoryIds.includes(id)
        ? editing.categoryIds.filter((c) => c !== id)
        : [...editing.categoryIds, id],
    });
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Tournaments</h1>
          <p className="text-sm text-white/50">{tournaments.length} total</p>
        </div>
        <Button onClick={openNew}>
          <PlusIcon className="h-4 w-4" /> New Tournament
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
          {tournaments.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-ink-800/60 p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="truncate font-semibold text-white">{t.name}</h4>
                  <StatusBadge status={t.status} />
                  {t.featured && (
                    <span className="rounded-full bg-brand-orange/20 px-2 py-0.5 text-[10px] font-semibold text-brand-orange-300">
                      Featured
                    </span>
                  )}
                </div>
                <p className="text-xs text-white/50">
                  {t.categoryNames?.[0] || "—"} · {formatCurrency(t.prizePool)} ·{" "}
                  {t.availableSlots}/{t.totalSlots} slots · {formatDateTime(t.matchDate)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(t)}>
                  Edit
                </Button>
                {t.status !== "completed" && (
                  <Button size="sm" variant="orange" onClick={() => setResultsFor(t)}>
                    <TrophyIcon className="h-4 w-4" /> Result
                  </Button>
                )}
                <Button size="sm" variant="danger" onClick={() => remove(t.id)}>
                  <TrashIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit modal */}
      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing?.id ? "Edit Tournament" : "New Tournament"} className="max-w-2xl">
        {editing && (
          <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1 [scrollbar-width:thin]">
            <Input label="Name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <div className="text-sm text-white/70">
              <p className="mb-1.5 font-medium">Categories</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCat(c.id)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs transition",
                      editing.categoryIds.includes(c.id)
                        ? "border-brand-purple/50 bg-brand-purple/20 text-white"
                        : "border-white/10 text-white/60",
                    )}
                  >
                    {c.icon} {c.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Input label="Entry Fee" type="number" value={editing.entryFee} onChange={(e) => setEditing({ ...editing, entryFee: e.target.value })} />
              <Input label="Prize Pool" type="number" value={editing.prizePool} onChange={(e) => setEditing({ ...editing, prizePool: e.target.value })} />
              <Input label="Per Kill" type="number" value={editing.perKill} onChange={(e) => setEditing({ ...editing, perKill: e.target.value })} />
              <Input label="Total Slots" type="number" value={editing.totalSlots} onChange={(e) => setEditing({ ...editing, totalSlots: e.target.value })} />
              <Input label="Available Slots" type="number" value={editing.availableSlots} onChange={(e) => setEditing({ ...editing, availableSlots: e.target.value })} />
              <Input label="Match Date" type="datetime-local" value={editing.matchDate} onChange={(e) => setEditing({ ...editing, matchDate: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Select label="Mode" options={modes.map((m) => ({ value: m, label: m }))} value={editing.mode} onChange={(e) => setEditing({ ...editing, mode: e.target.value as TournamentMode })} />
              <Input label="Map" value={editing.map} onChange={(e) => setEditing({ ...editing, map: e.target.value })} />
              <Select label="Status" options={statuses.map((s) => ({ value: s, label: s }))} value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as TournamentStatus })} />
            </div>
            <Input label="Banner URL" value={editing.bannerURL} onChange={(e) => setEditing({ ...editing, bannerURL: e.target.value })} placeholder="/banners/placeholder.svg" />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Room ID" value={editing.roomId} onChange={(e) => setEditing({ ...editing, roomId: e.target.value })} />
              <Input label="Room Password" value={editing.roomPassword} onChange={(e) => setEditing({ ...editing, roomPassword: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-sm text-white/80">
              <input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} />
              Featured
            </label>
            <label className="flex items-center gap-2 text-sm text-white/80">
              <input type="checkbox" checked={editing.revealRoom} onChange={(e) => setEditing({ ...editing, revealRoom: e.target.checked })} />
              Reveal room to joined players when live
            </label>
            <Textarea label="Description" rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            <Textarea label="Rules" rows={3} value={editing.rules} onChange={(e) => setEditing({ ...editing, rules: e.target.value })} />
            <Textarea label="Terms" rows={2} value={editing.terms} onChange={(e) => setEditing({ ...editing, terms: e.target.value })} />

            <div className="flex gap-3 pt-2">
              <Button variant="ghost" className="flex-1" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button className="flex-1" loading={busy} onClick={save}>
                {editing.id ? "Save Changes" : "Create"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {resultsFor && (
        <ResultEditor
          tournament={resultsFor}
          onClose={() => setResultsFor(null)}
          onSaved={async () => {
            setResultsFor(null);
            await load();
          }}
        />
      )}
    </div>
  );
}

function ResultEditor({
  tournament,
  onClose,
  onSaved,
}: {
  tournament: Tournament;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [rows, setRows] = useState(
    tournament.results && tournament.results.length > 0
      ? tournament.results
      : [{ uid: "", displayName: "", position: 1, kills: 0, reward: 0 }],
  );
  const [busy, setBusy] = useState(false);

  const update = (i: number, patch: Partial<(typeof rows)[number]>) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
  const add = () =>
    setRows((r) => [...r, { uid: "", displayName: "", position: r.length + 1, kills: 0, reward: 0 }]);

  const save = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/tournaments/${tournament.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ results: rows, status: "completed" }),
      });
      if (!res.ok) throw new Error();
      toast("Result published", "success");
      onSaved();
    } catch {
      toast("Failed to publish", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={`Publish Result — ${tournament.name}`} className="max-w-2xl">
      <div className="space-y-3">
        <div className="space-y-2">
          {rows.map((r, i) => (
            <div key={i} className="grid grid-cols-12 gap-2">
              <input
                className="input-dark col-span-4"
                placeholder="Player"
                value={r.displayName}
                onChange={(e) => update(i, { displayName: e.target.value })}
              />
              <input
                className="input-dark col-span-2"
                type="number"
                placeholder="#"
                value={r.position}
                onChange={(e) => update(i, { position: Number(e.target.value) })}
              />
              <input
                className="input-dark col-span-2"
                type="number"
                placeholder="Kills"
                value={r.kills}
                onChange={(e) => update(i, { kills: Number(e.target.value) })}
              />
              <input
                className="input-dark col-span-3"
                type="number"
                placeholder="Reward"
                value={r.reward}
                onChange={(e) => update(i, { reward: Number(e.target.value) })}
              />
              <button
                type="button"
                className="col-span-1 rounded-lg bg-ink-700 text-red-300"
                onClick={() => setRows((rows) => rows.filter((_, idx) => idx !== i))}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <Button variant="outline" onClick={add} className="w-full">
          <PlusIcon className="h-4 w-4" /> Add Row
        </Button>
        <div className="flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1" loading={busy} onClick={save}>
            Publish Result
          </Button>
        </div>
      </div>
    </Modal>
  );
}
