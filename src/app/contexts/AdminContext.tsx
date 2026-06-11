'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '../lib/apiClient';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface AdminContextType {
  admin: AdminUser | null;
  adminLogin: (email: string, password: string) => Promise<boolean>;
  adminLogout: () => void;
  isAdminLoggedIn: boolean;
  isReady: boolean;
}

const AdminContext = createContext<AdminContextType | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // Admin check is only needed on /admin pages — skip it everywhere else to avoid
    // spamming /api/auth/me and /api/admin/stats on every public page load.
    const adminPath = process.env.NEXT_PUBLIC_ADMIN_PATH || 'slbk-portal-9x2m/dashboard';
    const adminBase = adminPath.split('/')[0];
    if (typeof window !== 'undefined' && !window.location.pathname.startsWith(`/${adminBase}`)) {
      setIsReady(true);
      return;
    }

    const init = async () => {
      try {
        const me = await api.get<{ id: string; name: string; email: string }>('/api/auth/me');
        await api.get('/api/admin/stats');
        if (!cancelled) {
          setAdmin({
            id: me.id,
            name: me.name,
            email: me.email,
            role: 'Admin',
          });
        }
      } catch {
        if (!cancelled) setAdmin(null);
      } finally {
        if (!cancelled) setIsReady(true);
      }
    };

    void init();
    return () => { cancelled = true; };
  }, []);

  const adminLogin = async (email: string, password: string): Promise<boolean> => {
    try {
      const me = await api.post<{ id: string; name: string; email: string }>('/api/auth/login', { email, password });
      await api.get('/api/admin/stats');
      setAdmin({
        id: me.id,
        name: me.name,
        email: me.email,
        role: 'Admin',
      });
      return true;
    } catch {
      await api.post('/api/auth/logout', {}).catch(() => {});
      setAdmin(null);
      return false;
    }
  };

  const adminLogout = () => {
    api.post('/api/auth/logout', {}).catch(() => {});
    setAdmin(null);
  };

  return (
    <AdminContext.Provider value={{ admin, adminLogin, adminLogout, isAdminLoggedIn: !!admin, isReady }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error('useAdmin must be used within AdminProvider');
  return context;
}
