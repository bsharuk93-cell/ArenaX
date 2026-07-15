"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile as fbUpdateProfile,
  type User as FBUser,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase/client";
import { makeProfile } from "@/lib/data/mock";
import type { UserProfile } from "@/types";

const MOCK_USER_KEY = "arenax.session";
const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "admin@arenax.gg")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

interface AuthContextValue {
  user: UserProfile | null;
  firebaseUser: FBUser | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updateUserProfile: (patch: Partial<UserProfile>) => Promise<void>;
  reloadProfile: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isAdminEmail(email?: string): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FBUser | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Firebase mode
  useEffect(() => {
    if (!isFirebaseConfigured) {
      const raw = typeof window !== "undefined" ? localStorage.getItem(MOCK_USER_KEY) : null;
      setUser(raw ? (JSON.parse(raw) as UserProfile) : null);
      setLoading(false);
      return;
    }
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (fb) => {
      setFirebaseUser(fb);
      if (fb) {
        setUser({
          uid: fb.uid,
          displayName: fb.displayName || fb.email?.split("@")[0] || "Player",
          email: fb.email || "",
          photoURL: fb.photoURL || undefined,
          role: isAdminEmail(fb.email ?? undefined) ? "admin" : "user",
          emailVerified: fb.emailVerified,
          inGameName: fb.displayName || undefined,
          wallet: makeProfile(fb.uid, fb.displayName || "Player", fb.email || "").wallet,
          createdAt: fb.metadata.creationTime ? new Date(fb.metadata.creationTime).getTime() : Date.now(),
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const persistMock = useCallback((profile: UserProfile) => {
    setUser(profile);
    if (typeof window !== "undefined") localStorage.setItem(MOCK_USER_KEY, JSON.stringify(profile));
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      if (!isFirebaseConfigured) {
        await new Promise((r) => setTimeout(r, 400));
        const role = isAdminEmail(email) ? "admin" : "user";
        const uid = "u-" + Math.abs(hash(email)).toString(36);
        persistMock(makeProfile(uid, email.split("@")[0] || "Player", email, role));
        return;
      }
      const auth = getFirebaseAuth()!;
      await signInWithEmailAndPassword(auth, email, password);
    },
    [persistMock],
  );

  const register = useCallback(
    async (email: string, password: string, displayName: string) => {
      if (!isFirebaseConfigured) {
        await new Promise((r) => setTimeout(r, 400));
        const role = isAdminEmail(email) ? "admin" : "user";
        const uid = "u-" + Math.abs(hash(email)).toString(36);
        persistMock(makeProfile(uid, displayName, email, role));
        return;
      }
      const auth = getFirebaseAuth()!;
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (cred.user) await fbUpdateProfile(cred.user, { displayName });
    },
    [persistMock],
  );

  const logout = useCallback(async () => {
    if (!isFirebaseConfigured) {
      if (typeof window !== "undefined") localStorage.removeItem(MOCK_USER_KEY);
      setUser(null);
      return;
    }
    await fbSignOut(getFirebaseAuth()!);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!isFirebaseConfigured) {
      await new Promise((r) => setTimeout(r, 300));
      return;
    }
    await sendPasswordResetEmail(getFirebaseAuth()!, email);
  }, []);

  const updateUserProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!user) return;
      if (isFirebaseConfigured && firebaseUser) {
        if (patch.displayName) await fbUpdateProfile(firebaseUser, { displayName: patch.displayName });
      }
      persistMock({ ...user, ...patch, wallet: { ...user.wallet, ...(patch.wallet || {}) } });
    },
    [user, firebaseUser, persistMock],
  );

  const reloadProfile = useCallback(() => {
    if (!isFirebaseConfigured && typeof window !== "undefined") {
      const raw = localStorage.getItem(MOCK_USER_KEY);
      if (raw) setUser(JSON.parse(raw) as UserProfile);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      firebaseUser,
      loading,
      isAdmin: user?.role === "admin",
      login,
      register,
      logout,
      sendPasswordReset,
      updateUserProfile,
      reloadProfile,
    }),
    [user, firebaseUser, loading, login, register, logout, sendPasswordReset, updateUserProfile, reloadProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return h;
}
