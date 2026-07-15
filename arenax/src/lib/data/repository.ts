import { isFirebaseConfigured } from "@/lib/firebase/client";
import { store } from "./store";
import * as fs from "./firestore";
import type {
  Announcement,
  Category,
  JoinedMember,
  MatchStat,
  NotificationItem,
  Tournament,
  UserProfile,
  Wallet,
  WalletTransaction,
} from "@/types";

export async function getCategories(): Promise<Category[]> {
  if (isFirebaseConfigured) return fs.fsGetCategories();
  return [...store.categories].sort((a, b) => a.order - b.order).filter((c) => !c.hidden);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  if (isFirebaseConfigured) {
    const all = await fs.fsGetCategories();
    return all.find((c) => c.slug === slug) ?? null;
  }
  return store.categories.find((c) => c.slug === slug) ?? null;
}

interface TournamentFilter {
  categoryId?: string;
  status?: Tournament["status"];
  featured?: boolean;
  limit?: number;
}

export async function getTournaments(filter: TournamentFilter = {}): Promise<Tournament[]> {
  let items: Tournament[];
  if (isFirebaseConfigured) {
    items = await fs.fsGetTournaments({
      categoryId: filter.categoryId,
      status: filter.status,
      featured: filter.featured,
      limitCount: filter.limit,
    });
  } else {
    items = [...store.tournaments];
    if (filter.status) items = items.filter((t) => t.status === filter.status);
    if (filter.featured) items = items.filter((t) => t.featured);
    if (filter.categoryId) items = items.filter((t) => t.categoryIds.includes(filter.categoryId!));
    items.sort((a, b) => a.matchDate - b.matchDate);
    if (filter.limit) items = items.slice(0, filter.limit);
  }
  return items;
}

export async function getTournamentById(id: string): Promise<Tournament | null> {
  if (isFirebaseConfigured) return fs.fsGetTournament(id);
  return store.tournaments.find((t) => t.id === id || t.slug === id) ?? null;
}

export async function getAnnouncements(): Promise<Announcement[]> {
  if (isFirebaseConfigured) return fs.fsGetAnnouncements();
  return [...store.announcements].sort((a, b) => b.createdAt - a.createdAt);
}

export async function getRecentResults(limitCount = 6): Promise<Tournament[]> {
  if (isFirebaseConfigured) return fs.fsGetRecentResults(limitCount);
  return store.tournaments
    .filter((t) => t.status === "completed")
    .sort((a, b) => b.matchDate - a.matchDate)
    .slice(0, limitCount);
}

export async function getLeaderboard(limitCount = 20): Promise<MatchStat[]> {
  if (isFirebaseConfigured) return fs.fsGetLeaderboard(limitCount);
  return [...store.stats].sort((a, b) => b.points - a.points).slice(0, limitCount);
}

export async function getProfile(uid: string): Promise<UserProfile | null> {
  if (isFirebaseConfigured) return fs.fsGetProfile(uid);
  return store.getProfile(uid) ?? null;
}

export async function upsertProfile(profile: UserProfile): Promise<void> {
  if (isFirebaseConfigured) return fs.fsUpsertProfile(profile);
  store.ensureProfile(profile);
}

export async function getWallet(uid: string): Promise<Wallet | null> {
  if (isFirebaseConfigured) return fs.fsGetWallet(uid);
  return store.getWallet(uid) ?? null;
}

export async function getTransactions(uid: string): Promise<WalletTransaction[]> {
  if (isFirebaseConfigured) return fs.fsGetTransactions(uid);
  return store.transactions
    .filter((t) => t.uid === uid)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function createTransaction(
  uid: string,
  data: Omit<WalletTransaction, "id" | "uid" | "createdAt">,
): Promise<string> {
  if (isFirebaseConfigured) return fs.fsCreateTransaction(uid, data);
  const id = `tx-${Date.now()}`;
  store.transactions.push({ id, uid, ...data, createdAt: Date.now() });
  return id;
}

export async function updateWallet(uid: string, patch: Partial<Wallet>): Promise<void> {
  if (isFirebaseConfigured) return fs.fsUpdateWallet(uid, patch);
  const wallet = store.getWallet(uid);
  if (wallet) Object.assign(wallet, patch, { updatedAt: Date.now() });
}

export async function joinTournament(
  tournamentId: string,
  member: JoinedMember,
): Promise<void> {
  if (isFirebaseConfigured) return fs.fsJoinTournament(tournamentId, member);
  const t = store.tournaments.find((x) => x.id === tournamentId);
  if (!t) throw new Error("Tournament not found");
  if (t.availableSlots <= 0) throw new Error("No slots available");
  if (t.participants.some((p) => p.uid === member.uid)) throw new Error("Already joined");
  t.participants.push(member);
  t.availableSlots = Math.max(0, t.availableSlots - 1);
  t.updatedAt = Date.now();
}

export async function getNotifications(uid: string): Promise<NotificationItem[]> {
  if (isFirebaseConfigured) return fs.fsGetNotifications(uid);
  return store.notifications
    .filter((n) => n.uid === uid)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function markNotificationRead(uid: string, id: string): Promise<void> {
  if (isFirebaseConfigured) return fs.fsMarkNotificationRead(uid, id);
  const n = store.notifications.find((x) => x.id === id && x.uid === uid);
  if (n) n.read = true;
}

export async function getStats(): Promise<MatchStat[]> {
  if (isFirebaseConfigured) return fs.fsGetStats();
  return store.stats;
}

/* ---------------- Admin ---------------- */

export type TournamentInput = Omit<Tournament, "id" | "createdAt" | "updatedAt" | "participants"> & {
  participants?: JoinedMember[];
};

export async function createTournament(
  data: Omit<Tournament, "id" | "createdAt" | "updatedAt">,
): Promise<string> {
  if (isFirebaseConfigured) return fs.fsCreateTournament(data);
  const id = `t-${Date.now()}`;
  store.tournaments.push({ ...data, id, createdAt: Date.now(), updatedAt: Date.now() });
  return id;
}

export async function updateTournament(id: string, data: Partial<Tournament>): Promise<void> {
  if (isFirebaseConfigured) return fs.fsUpdateTournament(id, data);
  const t = store.tournaments.find((x) => x.id === id);
  if (t) Object.assign(t, data, { updatedAt: Date.now() });
}

export async function deleteTournament(id: string): Promise<void> {
  if (isFirebaseConfigured) return fs.fsDeleteTournament(id);
  store.tournaments = store.tournaments.filter((t) => t.id !== id);
}

export async function setCategory(data: Category): Promise<void> {
  if (isFirebaseConfigured) return fs.fsSetCategory(data);
  const idx = store.categories.findIndex((c) => c.id === data.id);
  if (idx >= 0) store.categories[idx] = data;
  else store.categories.push(data);
}

export async function deleteCategory(id: string): Promise<void> {
  if (isFirebaseConfigured) return fs.fsDeleteCategory(id);
  store.categories = store.categories.filter((c) => c.id !== id);
}

export async function getAdminStats(): Promise<{
  totalUsers: number;
  totalTournaments: number;
  activeTournaments: number;
  completedTournaments: number;
  pendingDeposits: number;
  pendingWithdrawals: number;
  revenue: number;
}> {
  if (isFirebaseConfigured) {
    const [users, tournaments] = await Promise.all([
      fs.fsGetLeaderboard(1000),
      fs.fsGetTournaments({}),
    ]);
    const active = tournaments.filter((t) => t.status === "ongoing" || t.status === "upcoming").length;
    const completed = tournaments.filter((t) => t.status === "completed").length;
    return {
      totalUsers: users.length,
      totalTournaments: tournaments.length,
      activeTournaments: active,
      completedTournaments: completed,
      pendingDeposits: 0,
      pendingWithdrawals: 0,
      revenue: 0,
    };
  }
  const tournaments = store.tournaments;
  const txns = store.transactions;
  return {
    totalUsers: store.profiles.length,
    totalTournaments: tournaments.length,
    activeTournaments: tournaments.filter((t) => t.status === "ongoing" || t.status === "upcoming").length,
    completedTournaments: tournaments.filter((t) => t.status === "completed").length,
    pendingDeposits: txns.filter((t) => t.type === "deposit" && t.status === "pending").length,
    pendingWithdrawals: txns.filter((t) => t.type === "withdrawal" && t.status === "pending").length,
    revenue: txns
      .filter((t) => (t.type === "entry" || t.type === "deposit") && t.status === "approved")
      .reduce((sum, t) => sum + t.amount, 0),
  };
}
