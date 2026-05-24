'use client'

import { createContext, useContext, useState, ReactNode } from 'react';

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
}

const AdminContext = createContext<AdminContextType | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);

  const adminLogin = async (email: string, password: string): Promise<boolean> => {
    // Mock admin credentials
    if (email === 'admin@slbooking.com' && password === 'admin123') {
      setAdmin({
        id: 'admin-1',
        name: 'Super Admin',
        email: 'admin@slbooking.com',
        role: 'Administrator',
      });
      return true;
    }
    return false;
  };

  const adminLogout = () => {
    setAdmin(null);
  };

  return (
    <AdminContext.Provider value={{ admin, adminLogin, adminLogout, isAdminLoggedIn: !!admin }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error('useAdmin must be used within AdminProvider');
  return context;
}
