'use client'

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Mail, CheckCircle, AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { api } from '../lib/apiClient';

export default function VerifyEmail() {
  const router = useRouter();

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [cooldown, setCooldown] = useState(0);

  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const code = digits.join('');

  // Cooldown countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const focusInput = useCallback((index: number) => {
    inputs.current[index]?.focus();
  }, []);

  const handleDigitChange = (index: number, value: string) => {
    const char = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = char;
    setDigits(next);
    if (char && index < 5) focusInput(index + 1);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        setDigits(next);
      } else if (index > 0) {
        focusInput(index - 1);
      }
    }
    if (e.key === 'ArrowLeft' && index > 0) focusInput(index - 1);
    if (e.key === 'ArrowRight' && index < 5) focusInput(index + 1);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = Array(6).fill('');
    pasted.split('').forEach((ch, i) => { next[i] = ch; });
    setDigits(next);
    focusInput(Math.min(pasted.length, 5));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return;
    setError('');
    setLoading(true);
    try {
      await api.post('/api/auth/verify-email/confirm', { code });
      setDone(true);
      setTimeout(() => router.push('/'), 3500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid or expired code. Please try again.');
      setDigits(['', '', '', '', '', '']);
      setTimeout(() => focusInput(0), 50);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || sending) return;
    setSending(true);
    setError('');
    setSuccessMsg('');
    try {
      await api.post('/api/auth/verify-email', {});
      setCooldown(60);
      setSuccessMsg('A new code has been sent to your email.');
      setDigits(['', '', '', '', '', '']);
      setTimeout(() => focusInput(0), 50);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to resend code. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-10"
      style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)' }}
    >
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl p-8">

          {/* Logo */}
          <div className="flex justify-center mb-6">
            <Image
              src="/e33f22c8f57ac029d2b21b7b913303c58a34d5a4.png"
              alt="SLbooking"
              height={80}
              width={320}
              className="object-contain"
              priority
            />
          </div>

          {done ? (
            /* ── Success state ── */
            <div className="text-center py-6">
              <div
                className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}
              >
                <CheckCircle className="h-8 w-8 text-emerald-500" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Email Verified!</h2>
              <p className="text-gray-500 text-sm mb-1">Your account is now fully activated.</p>
              <p className="text-gray-400 text-xs mb-6">Redirecting you home in a moment&hellip;</p>
              <Link
                href="/"
                className="inline-block px-6 py-2.5 rounded-xl text-emerald-600 border-2 border-emerald-200 hover:bg-emerald-50 transition-colors font-semibold text-sm"
              >
                Go to Homepage
              </Link>
            </div>
          ) : (
            /* ── Verification form ── */
            <>
              {/* Header */}
              <div className="text-center mb-8">
                <div
                  className="w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}
                >
                  <Mail className="h-7 w-7 text-emerald-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">Verify Your Email</h1>
                <p className="text-gray-500 text-sm leading-relaxed">
                  We sent a 6-digit code to your email address.<br />
                  Enter it below to activate your account.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                {/* OTP inputs */}
                <div
                  className="flex gap-2 justify-center mb-6"
                  onPaste={handlePaste}
                >
                  {digits.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => { inputs.current[i] = el; }}
                      type="text"
                      inputMode="numeric"
                      pattern="\d"
                      maxLength={2}
                      value={d}
                      onChange={(e) => handleDigitChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      onFocus={(e) => e.target.select()}
                      className="w-12 h-14 text-center text-2xl font-bold rounded-2xl border-2 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                      style={{
                        borderColor: d ? '#10b981' : '#e5e7eb',
                        background: d ? '#ecfdf5' : '#f9fafb',
                        color: '#065f46',
                      }}
                    />
                  ))}
                </div>

                {/* Success message */}
                {successMsg && (
                  <div className="flex items-start gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl mb-4">
                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-emerald-700">{successMsg}</p>
                  </div>
                )}

                {/* Error message */}
                {error && (
                  <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl mb-4">
                    <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading || code.length !== 6}
                  className="w-full py-3.5 rounded-2xl text-white font-semibold transition-all shadow-lg hover:shadow-xl disabled:opacity-60 flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
                >
                  {loading
                    ? <><Loader2 className="h-5 w-5 animate-spin" /> Verifying&hellip;</>
                    : 'Verify Email Address'}
                </button>
              </form>

              {/* Resend */}
              <div className="text-center mt-6">
                <p className="text-sm text-gray-500 mb-2">Didn&apos;t receive a code?</p>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={sending || cooldown > 0}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {sending
                    ? <Loader2 className="h-4 w-4 animate-spin" />
                    : <RefreshCw className="h-4 w-4" />}
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}
                </button>
              </div>

              {/* Skip link */}
              <p className="text-center text-sm text-gray-400 mt-5">
                <Link href="/" className="text-emerald-600 hover:text-emerald-700 font-semibold">
                  Skip for now &rarr;
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
