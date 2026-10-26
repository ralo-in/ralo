import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type AdminRole = "product_administrator" | "callback_administrator";

export interface AdminProfile {
  userId: string;
  email: string;
  fullName: string;
  role: AdminRole;
  status: string;
  userCode: string | null;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  admin: AdminProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshAdmin: () => Promise<AdminProfile | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function fetchAdmin(userId: string): Promise<AdminProfile | null> {
  const { data, error } = await supabase
    .from("administrators")
    .select("user_id, email, full_name, role, status, user_code")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) return null;
  return {
    userId: data.user_id,
    email: data.email,
    fullName: data.full_name,
    role: data.role as AdminRole,
    status: data.status ?? "active",
    userCode: data.user_code ?? null,
  };
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (!nextSession?.user) {
        setAdmin(null);
        setLoading(false);
        return;
      }
      // Defer the profile lookup out of the auth callback.
      setTimeout(async () => {
        setAdmin(await fetchAdmin(nextSession.user.id));
        setLoading(false);
      }, 0);
    });

    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        setAdmin(await fetchAdmin(data.session.user.id));
      }
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      admin,
      loading,
      signIn: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return { error: error ? error.message : null };
      },
      signOut: async () => {
        await supabase.auth.signOut();
        setAdmin(null);
        setUser(null);
        setSession(null);
      },
      refreshAdmin: async () => {
        const { data } = await supabase.auth.getUser();
        if (!data.user) return null;
        const profile = await fetchAdmin(data.user.id);
        setAdmin(profile);
        return profile;
      },
    }),
    [user, session, admin, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
