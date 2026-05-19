import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { api } from '../lib/apiClient';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  bio?: string;
  avatar?: string;
  joinedDate: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (params: { email: string; password: string; name: string; phone: string }) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'phone' | 'location' | 'bio' | 'avatar'>>) => Promise<void>;
  logout: () => Promise<void>;
  isLoggedIn: boolean;
  isReady: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const DEV_MOCK = process.env.NEXT_PUBLIC_DEV_MOCK === 'true';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      if (DEV_MOCK) {
        const stored = localStorage.getItem('slb_user');
        if (stored && !cancelled) setUser(JSON.parse(stored) as User);
        if (!cancelled) setIsReady(true);
        return;
      }

      try {
        const me = await api.get<User>('/api/auth/me');
        if (!cancelled) setUser(me);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setIsReady(true);
      }
    };

    void init();
    return () => { cancelled = true; };
  }, []);

  const login = async (email: string, password: string) => {
    if (DEV_MOCK) {
      const mockUser: User = {
        id: '1',
        name: 'Kasun Perera',
        email,
        phone: '+94 71 234 5678',
        location: 'Colombo, Sri Lanka',
        bio: 'Passionate traveler and local explorer.',
        joinedDate: 'March 2024',
      };
      localStorage.setItem('slb_user', JSON.stringify(mockUser));
      setUser(mockUser);
      setIsReady(true);
      return;
    }

    const me = await api.post<User>('/api/auth/login', { email, password });
    setUser(me);
  };

  const register = async ({ email, password, name, phone }: { email: string; password: string; name: string; phone: string }) => {
    if (DEV_MOCK) {
      const mockUser: User = {
        id: `local-${Date.now()}`,
        name,
        email,
        phone,
        joinedDate: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      };
      localStorage.setItem('slb_user', JSON.stringify(mockUser));
      setUser(mockUser);
      setIsReady(true);
      return;
    }

    const me = await api.post<User>('/api/auth/register', { email, password, name, phone });
    setUser(me);
  };

  const resetPassword = async (email: string) => {
    if (DEV_MOCK) return;
    await api.post('/api/auth/reset-password', { email });
  };

  const updateProfile = async (updates: Partial<Pick<User, 'name' | 'phone' | 'location' | 'bio' | 'avatar'>>) => {
    if (!user) return;

    if (DEV_MOCK) {
      const updated = { ...user, ...updates };
      localStorage.setItem('slb_user', JSON.stringify(updated));
      setUser(updated);
      return;
    }

    const updated = await api.patch<User>('/api/users/me', updates);
    setUser(updated);
  };

  const logout = async () => {
    if (!DEV_MOCK) {
      await api.post('/api/auth/logout', {}).catch(() => {});
    }
    localStorage.removeItem('slb_user');
    setUser(null);
    setIsReady(true);
  };

  const value = useMemo(
    () => ({
      user,
      login,
      register,
      resetPassword,
      updateProfile,
      logout,
      isLoggedIn: !!user,
      isReady,
    }),
    [user, isReady]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
