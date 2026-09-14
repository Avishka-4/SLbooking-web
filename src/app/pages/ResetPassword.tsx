'use client'

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { api } from '../lib/apiClient';

export default function ResetPassword() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!/^[a-f0-9]{64}$/.test(token)) setError('This reset link is invalid. Please request a new link.');
  }, [token]);

  const strength = password.length === 0 ? 0 : password.length < 8 ? 1 : password.length < 12 ? 2 : 3;
  const strengthLabel = ['', 'Too short', 'Good', 'Strong'][strength];
  const strengthColor = ['', '#ef4444', '#f59e0b', '#10b981'][strength];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/reset-password/confirm', { token, password });
      setDone(true);
      setTimeout(() => router.push('/login'), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)' }}>
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="flex justify-center mb-6">
            <Image src="/e33f22c8f57ac029d2b21b7b913303c58a34d5a4.png" alt="SLbooking" height={80} width={320} className="object-contain" priority />
          </div>

          {done ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}>
                <CheckCircle className="h-8 w-8 text-emerald-500" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Password Changed!</h2>
              <p className="text-gray-500 text-sm mb-1">Your password has been updated successfully.</p>
              <p className="text-gray-400 text-xs mb-6">Redirecting you to login…</p>
              <Link href="/login" className="inline-block px-6 py-2.5 rounded-xl text-emerald-600 border-2 border-emerald-200 hover:bg-emerald-50 transition-colors font-semibold">
                Go to Login
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-center text-gray-900 mb-1">Set New Password</h1>
              <p className="text-center text-gray-500 text-sm mb-8">Choose a strong password for your account.</p>

              {!/^[a-f0-9]{64}$/.test(token) ? (
                <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-2xl mb-6">
                  <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-red-700 font-semibold">Invalid link</p>
                    <p className="text-sm text-red-600 mt-1">{error}</p>
                    <Link href="/forgot-password" className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold mt-2 inline-block">
                      Request a new link →
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type={showPw ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        required
                        className="w-full pl-12 pr-12 py-3.5 rounded-2xl border-2 border-gray-200 focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                      <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    {password && (
                      <div className="mt-2">
                        <div className="flex gap-1 mb-1">
                          {[1, 2, 3].map((i) => (
                            <div key={i} className="flex-1 h-1.5 rounded-full transition-all duration-300" style={{ background: i <= strength ? strengthColor : '#e5e7eb' }} />
                          ))}
                        </div>
                        <p className="text-xs font-medium" style={{ color: strengthColor }}>{strengthLabel}</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="password"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        placeholder="Repeat new password"
                        required
                        className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-gray-200 focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                    </div>
                    {confirm && confirm !== password && (
                      <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" /> Passwords do not match</p>
                    )}
                    {confirm && confirm === password && password.length >= 8 && (
                      <p className="text-xs text-emerald-600 mt-1.5 flex items-center gap-1"><CheckCircle className="h-3.5 w-3.5" /> Passwords match</p>
                    )}
                  </div>

                  {error && (
                    <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                      <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !password || !confirm}
                    className="w-full py-3.5 rounded-2xl text-white font-semibold transition-all shadow-lg hover:shadow-xl disabled:opacity-60 flex items-center justify-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
                  >
                    {loading ? <><Loader2 className="h-5 w-5 animate-spin" /> Saving…</> : 'Set New Password'}
                  </button>
                </form>
              )}

              <p className="text-center text-sm text-gray-400 mt-6">
                Remember your password?{' '}
                <Link href="/login" className="text-emerald-600 hover:text-emerald-700 font-semibold">Sign in</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
