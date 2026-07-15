export type TournamentStatus =
  | "upcoming"
  | "ongoing"
  | "completed"
  | "cancelled";

export type TournamentMode = "solo" | "duo" | "squad" | "cs_ranked";

export type UserRole = "user" | "admin";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  hidden?: boolean;
  order: number;
  createdAt: number;
}

export interface JoinedMember {
  uid: string;
  displayName: string;
  photoURL?: string;
  slot: number;
  inGameName?: string;
  joinedAt: number;
}

export interface TournamentResult {
  uid: string;
  displayName: string;
  position: number;
  kills: number;
  reward: number;
  inGameName?: string;
}

export interface Tournament {
  id: string;
  name: string;
  slug: string;
  bannerURL?: string;
  categoryIds: string[];
  categoryNames?: string[];
  description?: string;
  rules?: string;
  terms?: string;
  entryFee: number;
  prizePool: number;
  perKill: number;
  totalSlots: number;
  availableSlots: number;
  matchDate: number;
  mode: TournamentMode;
  map: string;
  status: TournamentStatus;
  featured?: boolean;
  roomId?: string;
  roomPassword?: string;
  revealRoom?: boolean;
  results?: TournamentResult[];
  participants: JoinedMember[];
  createdAt: number;
  updatedAt: number;
}

export interface WalletTransaction {
  id: string;
  uid: string;
  type: "deposit" | "withdrawal" | "entry" | "reward" | "referral" | "payout";
  amount: number;
  status: "pending" | "approved" | "rejected";
  method?: string;
  note?: string;
  createdAt: number;
}

export interface Wallet {
  uid: string;
  balance: number;
  rewardBalance: number;
  referralBonus: number;
  referralCode: string;
  updatedAt: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  inGameName?: string;
  phone?: string;
  role: UserRole;
  emailVerified?: boolean;
  wallet: Wallet;
  createdAt: number;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  pinned?: boolean;
  createdAt: number;
}

export interface NotificationItem {
  id: string;
  uid: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: number;
}

export interface MatchStat {
  uid: string;
  displayName: string;
  played: number;
  wins: number;
  kills: number;
  points: number;
}

export interface Paginated<T> {
  items: T[];
  last?: unknown;
  hasMore: boolean;
}
