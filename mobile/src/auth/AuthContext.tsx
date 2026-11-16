import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { apiFetch, setAuthToken } from '../api/client';
import { queryClient } from '../api/queryClient';
import { registerPushToken } from './push';

const TOKEN_KEY = 'token';

export type User = {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  role: 'client' | 'pro';
  identity_verified: boolean;
  location_id: number | null;
};

type TokenOut = { access_token: string; user: User };

type AuthValue = {
  user: User | null;
  loading: boolean;
  signIn(email: string, password: string): Promise<void>;
  register(email: string, password: string, name: string): Promise<void>;
  savePhone(phone: string): Promise<void>;
  signOut(): void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}

/** The route a user belongs on, from their state. */
export function routeFor(user: User | null): string {
  if (!user) return '/(auth)/login';
  if (!user.phone) return '/(auth)/phone';
  return user.role === 'pro' ? '/(pro)' : '/(client)';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        if (!token) return;
        setAuthToken(token);
        const me = await apiFetch<User>('/me');
        if (cancelled) return;
        setUser(me);
        void registerPushToken();
      } catch {
        setAuthToken(null);
        await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => undefined);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const startSession = useCallback(async (out: TokenOut) => {
    queryClient.clear();
    setAuthToken(out.access_token);
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, out.access_token);
    } catch {
      // SecureStore has no web implementation; the session still works in memory there.
    }
    setUser(out.user);
    void registerPushToken();
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      loading,
      async signIn(email, password) {
        const out = await apiFetch<TokenOut>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        await startSession(out);
      },
      async register(email, password, name) {
        const out = await apiFetch<TokenOut>('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ email, password, name }),
        });
        await startSession(out);
      },
      async savePhone(phone) {
        setUser(await apiFetch<User>('/me/phone', { method: 'PUT', body: JSON.stringify({ phone }) }));
      },
      signOut() {
        setAuthToken(null);
        queryClient.clear();
        void SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => undefined);
        setUser(null);
      },
    }),
    [user, loading, startSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
