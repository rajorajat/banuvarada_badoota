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
import type { Profile } from "@/lib/supabase/types";

export interface AuthUser {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  user_metadata?: {
    full_name?: string | null;
    avatar_url?: string | null;
    picture?: string | null;
  };
}

interface AuthContextValue {
  user: AuthUser | null;
  profile: Profile | null;
  loading: boolean;
  isConfigured: boolean;
  mongoConfigured: boolean;
  googleConfigured: boolean;
  signInWithGoogle: (nextPath?: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [mongoConfigured, setMongoConfigured] = useState(false);
  const [googleConfigured, setGoogleConfigured] = useState(false);

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (!res.ok) throw new Error("Session fetch failed");
      const data = (await res.json()) as {
        user: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
        } | null;
        profile: Profile | null;
        mongoConfigured: boolean;
        googleConfigured: boolean;
      };

      setMongoConfigured(Boolean(data.mongoConfigured));
      setGoogleConfigured(Boolean(data.googleConfigured));
      setProfile(data.profile ?? null);
      if (data.user) {
        setUser({
          ...data.user,
          user_metadata: {
            full_name: data.user.full_name,
            avatar_url: data.user.avatar_url,
            picture: data.user.avatar_url,
          },
        });
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const signInWithGoogle = useCallback(
    async (nextPath = "/account"): Promise<{ error?: string }> => {
      if (!googleConfigured) {
        return {
          error:
            "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local and restart the server.",
        };
      }
      window.location.href = `/api/auth/google?next=${encodeURIComponent(
        nextPath
      )}`;
      return {};
    },
    [googleConfigured]
  );

  const signOut = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    await loadSession();
  }, [loadSession]);

  const isConfigured = mongoConfigured && googleConfigured;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      isConfigured,
      mongoConfigured,
      googleConfigured,
      signInWithGoogle,
      signOut,
      refreshProfile,
    }),
    [
      user,
      profile,
      loading,
      isConfigured,
      mongoConfigured,
      googleConfigured,
      signInWithGoogle,
      signOut,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
