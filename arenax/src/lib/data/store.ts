import type {
  Announcement,
  Category,
  MatchStat,
  NotificationItem,
  Tournament,
  UserProfile,
  Wallet,
  WalletTransaction,
} from "@/types";
import {
  seedAnnouncements,
  seedCategories,
  seedNotifications,
  seedProfiles,
  seedStats,
  seedTournaments,
  seedTransactions,
} from "./mock";

/**
 * In-memory database used when Firebase is not configured.
 * Persists for the lifetime of the server process (demo mode).
 */
class MemoryStore {
  categories: Category[] = structuredClone(seedCategories);
  tournaments: Tournament[] = structuredClone(seedTournaments);
  announcements: Announcement[] = structuredClone(seedAnnouncements);
  profiles: UserProfile[] = structuredClone(seedProfiles);
  transactions: WalletTransaction[] = structuredClone(seedTransactions);
  notifications: NotificationItem[] = structuredClone(seedNotifications);
  stats: MatchStat[] = structuredClone(seedStats);

  getProfile(uid: string): UserProfile | undefined {
    return this.profiles.find((p) => p.uid === uid);
  }

  ensureProfile(profile: UserProfile): void {
    const existing = this.getProfile(profile.uid);
    if (existing) {
      this.profiles = this.profiles.map((p) => (p.uid === profile.uid ? { ...p, ...profile } : p));
    } else {
      this.profiles.push(profile);
    }
  }

  getWallet(uid: string): Wallet | undefined {
    return this.getProfile(uid)?.wallet;
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __arenaxStore: MemoryStore | undefined;
}

export const store: MemoryStore =
  globalThis.__arenaxStore ?? (globalThis.__arenaxStore = new MemoryStore());
