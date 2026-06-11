'use client'

import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { getSupabaseBrowserClient } from '../lib/supabase-browser';
import { api } from '../lib/apiClient';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone?: string;
  location?: string;
  bio?: string;
  avatar?: string;
  joinedDate: string;
  isVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (params: { email: string; password: string; name: string; phone: string }) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'phone' | 'location' | 'bio' | 'avatar'>>) => Promise<void>;
  resendVerifyEmail: () => Promise<void>;
  confirmVerifyEmail: (code: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoggedIn: boolean;
  isReady: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]     = useState<User | null>(null);
  const [isReady, setReady] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    let cancelled = false;

    const fetchMe = async () => {
      try {
        const me = await api.get<User>('/api/auth/me');
        // Admin accounts belong to the admin portal only — treat them as not logged in here.
        if (!cancelled) setUser(me.role === 'admin' ? null : me);
      } catch {
        // Access token may have expired — try refreshing with the 30-day refresh token cookie
        try {
          await api.post('/api/auth/refresh', {});
          const me = await api.get<User>('/api/auth/me');
          if (!cancelled) setUser(me.role === 'admin' ? null : me);
        } catch {
          if (!cancelled) setUser(null);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    };

    if (supabase) {
      // onAuthStateChange fires INITIAL_SESSION on mount.
      // Always call fetchMe() so custom-JWT logins (no Supabase session) stay authenticated.
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (cancelled) return;
        if (session) {
          fetchMe();
        } else {
          // No Supabase session — still try the custom JWT / refresh-token path
          fetchMe();
        }
      });

      return () => {
        cancelled = true;
        subscription.unsubscribe();
      };
    } else {
      // No Supabase — rely solely on JWT cookie via /api/auth/me
      fetchMe();
      return () => { cancelled = true; };
    }
  }, []);

  const login = async (email: string, password: string) => {
    const me = await api.post<User>('/api/auth/login', { email, password });
    setUser(me);
  };

  const register = async ({ email, password, name, phone }: { email: string; password: string; name: string; phone: string }) => {
    const me = await api.post<User>('/api/auth/register', { email, password, name, phone });
    setUser(me);
  };

  const resetPassword = async (email: string) => {
    await api.post('/api/auth/reset-password', { email });
  };

  const updateProfile = async (updates: Partial<Pick<User, 'name' | 'phone' | 'location' | 'bio' | 'avatar'>>) => {
    if (!user) return;
    const updated = await api.patch<User>('/api/users/me', updates);
    setUser(updated);
  };

  const resendVerifyEmail = async () => {
    await api.post('/api/auth/verify-email', {});
  };

  const confirmVerifyEmail = async (code: string) => {
    await api.post('/api/auth/verify-email/confirm', { code });
    const me = await api.get<User>('/api/auth/me');
    setUser(me);
  };

  const logout = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut().catch(() => {});
    await api.post('/api/auth/logout', {}).catch(() => {});
    setUser(null);
    setReady(true);
  };

  const value = useMemo(
    () => ({ user, login, register, resetPassword, updateProfile, resendVerifyEmail, confirmVerifyEmail, logout, isLoggedIn: !!user, isReady }),
    [user, isReady],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
