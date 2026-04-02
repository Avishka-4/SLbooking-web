import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { supabase } from '../lib/supabaseClient';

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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  const mapToUser = (authUser: { id: string; email?: string | null }, profile?: Partial<User> | null): User => {
    const email = profile?.email ?? authUser.email ?? '';
    return {
      id: authUser.id,
      name: profile?.name ?? 'User',
      email,
      phone: profile?.phone,
      location: profile?.location,
      bio: profile?.bio,
      avatar: profile?.avatar,
      joinedDate: profile?.joinedDate ?? '—',
    };
  };

  const fetchProfile = async (userId: string) => {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id,name,email,phone,location,bio,avatar,joinedDate')
        .eq('id', userId)
        .maybeSingle();
      if (error) return null;
      return data as Partial<User> | null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      if (!supabase) {
        if (!cancelled) setIsReady(true);
        return;
      }

      const { data } = await supabase.auth.getSession();
      const authUser = data.session?.user;
      if (authUser) {
        const profile = await fetchProfile(authUser.id);
        if (!cancelled) {
          setUser(mapToUser({ id: authUser.id, email: authUser.email }, profile));
        }
      } else if (!cancelled) {
        setUser(null);
      }

      if (!cancelled) setIsReady(true);
    };

    void init();

    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const authUser = session?.user;
      if (!authUser) {
        setUser(null);
        setIsReady(true);
        return;
      }
      const profile = await fetchProfile(authUser.id);
      setUser(mapToUser({ id: authUser.id, email: authUser.email }, profile));
      setIsReady(true);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    if (!supabase) {
      setUser({
        id: '1',
        name: 'Kasun Perera',
        email,
        phone: '+94 71 234 5678',
        location: 'Colombo, Sri Lanka',
        bio: 'Passionate traveler and local explorer. Love discovering the best of Sri Lanka.',
        joinedDate: 'March 2024',
      });
      setIsReady(true);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (!data.user) throw new Error('Login failed');

    const profile = await fetchProfile(data.user.id);
    setUser(mapToUser({ id: data.user.id, email: data.user.email }, profile));
  };

  const register = async ({ email, password, name, phone }: { email: string; password: string; name: string; phone: string }) => {
    if (!supabase) {
      setUser({
        id: `local-${Date.now()}`,
        name,
        email,
        phone,
        joinedDate: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      });
      setIsReady(true);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, phone },
      },
    });

    if (error) throw error;

    const newUserId = data.user?.id;
    if (newUserId) {
      await supabase
        .from('profiles')
        .upsert({
          id: newUserId,
          name,
          email,
          phone,
          joinedDate: new Date().toISOString(),
        });

      const profile = await fetchProfile(newUserId);
      setUser(mapToUser({ id: newUserId, email }, profile ?? { name, email, phone, joinedDate: new Date().toISOString() }));
    }
  };

  const resetPassword = async (email: string) => {
    if (!supabase) return;
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  };

  const updateProfile = async (updates: Partial<Pick<User, 'name' | 'phone' | 'location' | 'bio' | 'avatar'>>) => {
    if (!user) return;

    if (!supabase) {
      setUser((prev) => (prev ? { ...prev, ...updates } : prev));
      return;
    }

    await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        ...updates,
      });

    const profile = await fetchProfile(user.id);
    setUser(mapToUser({ id: user.id, email: user.email }, profile ?? { ...user, ...updates }));
  };

  const logout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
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
