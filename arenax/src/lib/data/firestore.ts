import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  increment,
  writeBatch,
  type QueryConstraint,
} from "firebase/firestore";
import { getFirestoreDB } from "@/lib/firebase/client";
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

function db() {
  const instance = getFirestoreDB();
  if (!instance) throw new Error("Firestore is not initialized");
  return instance;
}

export async function fsGetCategories(): Promise<Category[]> {
  const snap = await getDocs(query(collection(db(), "categories"), orderBy("order", "asc")));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as Category))
    .filter((c) => !c.hidden);
}

interface TournamentFilter {
  categoryId?: string;
  status?: string;
  featured?: boolean;
  limitCount?: number;
}

export async function fsGetTournaments(filter: TournamentFilter = {}): Promise<Tournament[]> {
  const constraints: QueryConstraint[] = [];
  if (filter.status) constraints.push(where("status", "==", filter.status));
  if (filter.featured) constraints.push(where("featured", "==", true));
  constraints.push(orderBy("matchDate", "asc"));
  if (filter.limitCount) constraints.push(limit(filter.limitCount));
  const snap = await getDocs(query(collection(db(), "tournaments"), ...constraints));
  let items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Tournament));
  if (filter.categoryId) {
    items = items.filter((t) => t.categoryIds.includes(filter.categoryId!));
  }
  return items;
}

export async function fsGetTournament(id: string): Promise<Tournament | null> {
  const ref = doc(db(), "tournaments", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Tournament;
}

export async function fsCreateTournament(data: Omit<Tournament, "id" | "createdAt" | "updatedAt">): Promise<string> {
  const ref = await addDoc(collection(db(), "tournaments"), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function fsUpdateTournament(id: string, data: Partial<Tournament>): Promise<void> {
  await updateDoc(doc(db(), "tournaments", id), { ...data, updatedAt: serverTimestamp() });
}

export async function fsDeleteTournament(id: string): Promise<void> {
  await deleteDoc(doc(db(), "tournaments", id));
}

export async function fsJoinTournament(tournamentId: string, member: JoinedMember): Promise<void> {
  const ref = doc(db(), "tournaments", tournamentId);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Tournament not found");
  const data = snap.data() as Tournament;
  const participants = [...(data.participants || []), member];
  await updateDoc(ref, {
    participants,
    availableSlots: Math.max(0, data.availableSlots - 1),
    updatedAt: serverTimestamp(),
  });
}

export async function fsGetAnnouncements(): Promise<Announcement[]> {
  const snap = await getDocs(query(collection(db(), "announcements"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Announcement));
}

export async function fsGetRecentResults(limitCount = 6): Promise<Tournament[]> {
  const snap = await getDocs(
    query(
      collection(db(), "tournaments"),
      where("status", "==", "completed"),
      orderBy("matchDate", "desc"),
      limit(limitCount),
    ),
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Tournament));
}

export async function fsGetLeaderboard(limitCount = 20): Promise<MatchStat[]> {
  const snap = await getDocs(query(collection(db(), "stats"), orderBy("points", "desc"), limit(limitCount)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as unknown as MatchStat));
}

export async function fsGetProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db(), "users", uid));
  if (!snap.exists()) return null;
  return { uid: snap.id, ...snap.data() } as UserProfile;
}

export async function fsUpsertProfile(profile: UserProfile): Promise<void> {
  const ref = doc(db(), "users", profile.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await updateDoc(ref, { ...profile });
  } else {
    await setDoc(ref, profile);
  }
}

export async function fsGetWallet(uid: string): Promise<Wallet | null> {
  const profile = await fsGetProfile(uid);
  return profile?.wallet ?? null;
}

export async function fsGetTransactions(uid: string): Promise<WalletTransaction[]> {
  const snap = await getDocs(
    query(collection(db(), "users", uid, "transactions"), orderBy("createdAt", "desc")),
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as WalletTransaction));
}

export async function fsCreateTransaction(
  uid: string,
  data: Omit<WalletTransaction, "id" | "uid" | "createdAt">,
): Promise<string> {
  const ref = await addDoc(collection(db(), "users", uid, "transactions"), {
    ...data,
    uid,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function fsUpdateWallet(uid: string, patch: Partial<Wallet>): Promise<void> {
  const ref = doc(db(), "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const current = snap.data() as UserProfile;
  await updateDoc(ref, { wallet: { ...current.wallet, ...patch, updatedAt: serverTimestamp() } });
}

export async function fsGetNotifications(uid: string): Promise<NotificationItem[]> {
  const snap = await getDocs(
    query(collection(db(), "users", uid, "notifications"), orderBy("createdAt", "desc")),
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as NotificationItem));
}

export async function fsMarkNotificationRead(uid: string, id: string): Promise<void> {
  await updateDoc(doc(db(), "users", uid, "notifications", id), { read: true });
}

export async function fsGetStats(): Promise<MatchStat[]> {
  const snap = await getDocs(query(collection(db(), "stats"), orderBy("points", "desc")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as unknown as MatchStat));
}

export async function fsSetCategory(data: Category): Promise<void> {
  await setDoc(doc(db(), "categories", data.id), data);
}

export async function fsDeleteCategory(id: string): Promise<void> {
  await deleteDoc(doc(db(), "categories", id));
}

export { increment, writeBatch };
