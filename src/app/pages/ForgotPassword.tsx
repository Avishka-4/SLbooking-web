'use client'

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to send reset email. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)' }}>
      <div className="w-full max-w-md p-8">
        <Link href="/login" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </Link>

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="flex justify-center mb-6">
            <Image src="/e33f22c8f57ac029d2b21b7b913303c58a34d5a4.png" alt="SLbooking" height={80} width={320} className="object-contain" priority />
          </div>

          {!sent ? (
            <>
              <h1 className="text-2xl text-center mb-2" style={{ fontWeight: 800, color: '#1f2937' }}>
                Forgot Password?
              </h1>
              <p className="text-center text-gray-500 text-sm mb-8">
                Enter your email address and we'll send you a link to reset your password.
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm mb-2" style={{ fontWeight: 600, color: '#374151' }}>
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      required
                      className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-gray-200 focus:border-emerald-500 focus:outline-none transition-colors text-gray-900"
                      style={{ boxShadow: 'none' }}
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-xl">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full py-3.5 rounded-2xl text-white transition-all shadow-lg hover:shadow-xl"
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)', fontWeight: 600 }}
                >
                  {sending ? 'Sending…' : 'Send Reset Link'}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}>
                <CheckCircle className="h-8 w-8 text-emerald-500" />
              </div>
              <h2 className="text-xl mb-2" style={{ fontWeight: 700, color: '#1f2937' }}>
                Check Your Email
              </h2>
              <p className="text-gray-600 text-sm mb-6">
                If an account exists for this email, a password reset link will be sent to<br />
                <strong>{email}</strong>
              </p>
              <p className="text-xs text-gray-400 mb-6">
                Didn't receive the email? Check your spam folder or{' '}
                <button onClick={() => setSent(false)} className="text-emerald-600 hover:text-emerald-700 font-semibold">
                  try again
                </button>
              </p>
              <Link
                href="/login"
                className="inline-block px-6 py-2.5 rounded-xl text-emerald-600 border-2 border-emerald-200 hover:bg-emerald-50 transition-colors"
                style={{ fontWeight: 600 }}
              >
                Return to Login
              </Link>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-500 mt-6">
          © 2026 SLbooking. All rights reserved.
        </p>
      </div>
    </div>
  );
}
