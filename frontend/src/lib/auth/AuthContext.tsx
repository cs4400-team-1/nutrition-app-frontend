import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { supabaseAuthAdapter as auth } from './supabaseAuthAdapter';
import { ensureProfile } from './profileApi';
import type { AuthUser } from './types';

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  /** Logged in, but the profile row could not be created. Not fatal. */
  profileError: string | null;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Token refreshes fire the auth listener too, so this stops us re-POSTing the
  // profile on every refresh.
  const healedUserId = useRef<string | null>(null);

  const reconcileProfile = useCallback(async (current: AuthUser) => {
    if (healedUserId.current === current.id) return;

    try {
      await ensureProfile(auth, current.name);
      healedUserId.current = current.id;
      setProfileError(null);
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : 'Your profile could not be set up. It will be retried next time you sign in.',
      );
    }
  }, []);

  useEffect(() => {
    let active = true;

    auth
      .getCurrentUser()
      .then((current) => {
        if (!active) return;
        setUser(current);
        if (current) void reconcileProfile(current);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const unsubscribe = auth.onAuthChange((current) => {
      if (!active) return;
      setUser(current);
      if (current) {
        void reconcileProfile(current);
      } else {
        healedUserId.current = null;
        setProfileError(null);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [reconcileProfile]);

  const signOut = useCallback(async () => {
    await auth.signOut();
    healedUserId.current = null;
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, profileError, signOut }),
    [user, loading, profileError, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>.');
  }
  return context;
}
