'use client'

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User, Mail, LogOut, CreditCard, Megaphone,
  Home, HelpCircle, LogIn, Heart,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function HeaderAuthSection() {
  const [mounted, setMounted] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const { isLoggedIn, user, logout, isReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!mounted || !isReady) return <div className="w-10 h-10" />;

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    router.refresh();
    router.push('/');
  };

  return (
    <>
      {isLoggedIn && (
        <Link
          href="/messages"
          className="relative p-2.5 text-gray-700 hover:text-gray-900 hover:bg-white/20 rounded-xl transition-colors"
          title="Messages"
        >
          <Mail className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </Link>
      )}

      <div ref={profileRef} className="relative">
        {isLoggedIn ? (
          <>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 p-1.5 border border-gray-300 rounded-xl hover:bg-white/20 transition-all"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-lg object-cover"
                />
              ) : (
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm"
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)', fontWeight: 700 }}
                >
                  {user?.name?.charAt(0)}
                </div>
              )}
            </button>

            {profileOpen && (
              <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-emerald-100 py-2 z-50">
                <div className="px-4 py-3 border-b border-gray-100 mb-1">
                  <p className="text-gray-900 text-sm" style={{ fontWeight: 600 }}>{user?.name}</p>
                  <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                </div>
                {[
                  { label: 'View Profile',  icon: <User className="h-4 w-4" />,     href: '/profile' },
                  { label: 'Liked Posts',   icon: <Heart className="h-4 w-4" />,    href: '/profile/liked-posts' },
                  { label: 'Payments',      icon: <CreditCard className="h-4 w-4" />, href: '/profile/payments' },
                  { label: 'Manage Ads',    icon: <Megaphone className="h-4 w-4" />, href: '/profile/manage-ads' },
                  { label: 'Hosted by Me',  icon: <Home className="h-4 w-4" />,     href: '/profile/hosted-by-me' },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-emerald-50 transition-colors text-sm text-gray-700"
                  >
                    <span className="text-emerald-500">{item.icon}</span>
                    {item.label}
                  </Link>
                ))}
                <div className="border-t border-gray-100 mt-1 pt-1">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-red-50 transition-colors text-sm text-red-500"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 p-2 border border-gray-300 rounded-xl hover:bg-white/20 transition-all"
            >
              <User className="h-5 w-5 text-gray-700" />
            </button>

            {profileOpen && (
              <div className="absolute top-full right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-emerald-100 py-2 z-50">
                <Link
                  href="/faqs"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-emerald-50 transition-colors text-sm text-gray-700"
                >
                  <HelpCircle className="h-4 w-4 text-emerald-500" />
                  FAQs
                </Link>
                <Link
                  href="/login"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-emerald-50 transition-colors text-sm text-gray-700"
                >
                  <LogIn className="h-4 w-4 text-emerald-500" />
                  Login / Register
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
