'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { ApiUser } from '@reclaim/shared';
import { api, clearSession } from './api';

/**
 * Auth state for the web app. The token and user are persisted in
 * localStorage under "reclaim.token" / "reclaim.user" and rehydrated on mount.
 */

interface AuthContextValue {
  user: ApiUser | null;
  token: string | null;
  /** True until the initial localStorage rehydration has run. */
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  signup: (username: string, password: string, displayName: string, email?: string) => Promise<void>;
  logout: () => void;
  setUser: (user: ApiUser | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function persist(token: string, user: ApiUser): void {
  try {
    window.localStorage.setItem('reclaim.token', token);
    window.localStorage.setItem('reclaim.user', JSON.stringify(user));
  } catch {
    /* storage unavailable — keep in-memory only */
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<ApiUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = window.localStorage.getItem('reclaim.token');
      const storedUser = window.localStorage.getItem('reclaim.user');
      if (storedToken) {
        setToken(storedToken);
        setUserState(storedUser ? (JSON.parse(storedUser) as ApiUser) : null);
      }
    } catch {
      /* ignore malformed storage */
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const res = await api.login({ username, password });
    persist(res.token, res.user);
    setToken(res.token);
    setUserState(res.user);
  }, []);

  const signup = useCallback(
    async (username: string, password: string, displayName: string, email?: string) => {
      const res = await api.signup({ username, password, displayName, ...(email ? { email } : {}) });
      persist(res.token, res.user);
      setToken(res.token);
      setUserState(res.user);
    },
    [],
  );

  const logout = useCallback(() => {
    clearSession();
    setToken(null);
    setUserState(null);
  }, []);

  const setUser = useCallback((next: ApiUser | null) => {
    setUserState(next);
    try {
      if (next) window.localStorage.setItem('reclaim.user', JSON.stringify(next));
      else window.localStorage.removeItem('reclaim.user');
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, loading, login, signup, logout, setUser }),
    [user, token, loading, login, signup, logout, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
