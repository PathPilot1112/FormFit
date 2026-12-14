'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { loadAccount, recordLogin, type PlanRow, type UserRow } from '@/lib/db';

interface AuthState {
  /** `false` until the saved session has been read once. */
  ready: boolean;
  session: Session | null;
  user: User | null;
  /** Row from the public.users table, or null when the table is missing. */
  profile: UserRow | null;
  plan: PlanRow | null;
  isAdmin: boolean;
  signOut: () => Promise<void>;
  /** Reloads the users row, for example after an upgrade. */
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  ready: false,
  session: null,
  user: null,
  profile: null,
  plan: null,
  isAdmin: false,
  signOut: async () => {},
  refresh: async () => {},
});

/** Keeps the whole site in sync with the Supabase session and users table. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!supabase);
  const [profile, setProfile] = useState<UserRow | null>(null);
  const [plan, setPlan] = useState<PlanRow | null>(null);

  useEffect(() => {
    if (!supabase) {
      setReady(true);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        setReady(true);
      },
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const userId = session?.user?.id ?? null;
  const currentUser = session?.user ?? null;

  const refresh = useCallback(async () => {
    if (!currentUser) {
      setProfile(null);
      setPlan(null);
      return;
    }
    const account = await loadAccount(currentUser);
    setProfile(account.profile);
    setPlan(account.plan);
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) {
      setProfile(null);
      setPlan(null);
      return;
    }

    let active = true;
    (async () => {
      await recordLogin(currentUser);
      const account = await loadAccount(currentUser);
      if (!active) return;
      setProfile(account.profile);
      setPlan(account.plan);
    })();

    return () => {
      active = false;
    };
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo<AuthState>(
    () => ({
      ready,
      session,
      user: currentUser,
      profile,
      plan,
      isAdmin: profile?.role === 'admin',
      signOut: async () => {
        if (supabase) {
          await supabase.auth.signOut();
        }
        setSession(null);
        setProfile(null);
        setPlan(null);
      },
      refresh,
    }),
    [ready, session, currentUser, profile, plan, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
