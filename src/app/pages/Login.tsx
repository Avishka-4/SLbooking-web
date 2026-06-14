'use client'

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Eye, EyeOff, Mail, Lock, User, Phone,
  AlertCircle, Loader2, ArrowRight, CheckCircle2,
  Home, ShoppingBag, Shield,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const OAUTH_ERRORS: Record<string, string> = {
  google_cancelled: 'Google sign-in was cancelled.',
  google_failed:    'Google sign-in failed. Please try again.',
  oauth_not_configured: 'Social login is not yet configured on this server.',
  oauth_failed:     'Sign-in could not be completed. Please try again.',
  access_denied:    'Access was denied. Please try again.',
};

const FEATURES = [
  { icon: Home,        label: 'Rentals & Stays',    desc: 'Find short and long-term rentals' },
  { icon: ShoppingBag, label: 'Buy & Sell',          desc: 'Vehicles, land & businesses' },
  { icon: Shield,      label: 'Verified Listings',   desc: 'Trusted sellers across Sri Lanka' },
];

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

export default function Login() {
  const [mode, setMode]         = useState<'login' | 'register'>('login');
  const [showPass, setShowPass] = useState(false);
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [name, setName]         = useState('');
  const [phone, setPhone]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError]       = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register, isLoggedIn, isReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isReady && isLoggedIn && !submitting) {
      const params = new URLSearchParams(window.location.search);
      router.replace(params.get('next') ?? '/');
    }
  }, [isReady, isLoggedIn, submitting, router]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('error');
    if (code) {
      setError(OAUTH_ERRORS[code] ?? 'Sign-in failed. Please try again.');
      const clean = new URL(window.location.href);
      clean.searchParams.delete('error');
      window.history.replaceState({}, '', clean.toString());
    }
  }, []);

  const switchMode = (next: 'login' | 'register') => { setMode(next); setError(''); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please fill in all required fields.'); return; }
    if (mode === 'register' && (!name || !phone)) { setError('Please fill in all required fields.'); return; }
    setLoading(true);
    setSubmitting(true);
    try {
      if (mode === 'register') await register({ email, password, name, phone });
      else await login(email, password);
      const params = new URLSearchParams(window.location.search);
      router.refresh();
      router.push(params.get('next') ?? '/');
    } catch (err) {
      setSubmitting(false);
      const msg = err instanceof Error ? err.message : '';
      setError(
        mode === 'register'
          ? (msg || 'Registration failed. Please try again.')
          : 'Incorrect email or password. Please check your credentials and try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    setOauthLoading(true);
    window.location.href = '/api/auth/google';
  };

  const busy = loading || oauthLoading;

  return (
    <div
      className="min-h-screen flex"
      style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 30%, #a7f3d0 60%, #86efac 100%)' }}
    >
      {/* ── Left decorative panel ────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-16 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-0 left-0 w-96 h-96 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #ffffff, transparent)', transform: 'translate(-30%, -30%)' }} />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #ffffff, transparent)', transform: 'translate(30%, 30%)' }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #ffffff, transparent)', transform: 'translate(-50%, -50%)' }} />

        <div className="relative z-10 text-center w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center justify-center mb-10">
            <Image
              src="/e33f22c8f57ac029d2b21b7b913303c58a34d5a4.png"
              alt="SLbooking"
              width={1280}
              height={320}
              className="h-28 w-auto object-contain drop-shadow-lg"
              priority
            />
          </div>

          {/* Tagline */}
          <h1 className="text-3xl font-extrabold text-emerald-900 mb-3">
            Sri Lanka&apos;s Marketplace
          </h1>
          <p className="text-emerald-700 text-base mb-12 leading-relaxed">
            Connect with verified sellers across all 25 districts.<br />
            Rent, buy, sell, and discover with confidence.
          </p>

          {/* Feature cards */}
          <div className="flex flex-col gap-4">
            {FEATURES.map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="flex items-center gap-4 bg-white/40 backdrop-blur-sm rounded-2xl px-5 py-4 text-left shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-700 text-emerald-900 text-sm font-bold">{label}</p>
                  <p className="text-emerald-700 text-xs mt-0.5">{desc}</p>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-500 ml-auto flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form panel ────────────────────────────────────────── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-16">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center mb-8">
            <Image
              src="/e33f22c8f57ac029d2b21b7b913303c58a34d5a4.png"
              alt="SLbooking"
              width={320}
              height={80}
              className="h-20 w-auto object-contain drop-shadow-lg"
              priority
            />
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            {/* Top accent bar */}
            <div style={{ height: '4px', background: 'linear-gradient(90deg, #059669, #10b981, #34d399, #10b981, #059669)' }} />

            <div className="p-8 lg:p-10">

              {/* Heading */}
              <div className="text-center mb-7">
                <h2 className="text-2xl font-extrabold text-gray-900">
                  {mode === 'login' ? 'Welcome back' : 'Create your account'}
                </h2>
                <p className="text-sm text-gray-500 mt-1.5">
                  {mode === 'login'
                    ? 'Sign in to continue to SLbooking'
                    : 'Join thousands of users across Sri Lanka'}
                </p>
              </div>

              {/* Tab switcher */}
              <div className="flex bg-gray-100 rounded-2xl p-1 mb-6">
                {(['login', 'register'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => switchMode(m)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-200"
                    style={
                      mode === m
                        ? { background: '#fff', color: '#059669', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }
                        : { background: 'transparent', color: '#9ca3af' }
                    }
                  >
                    {m === 'login' ? 'Sign In' : 'Sign Up'}
                  </button>
                ))}
              </div>

              {/* Google */}
              <button
                type="button"
                onClick={handleGoogle}
                disabled={busy}
                className="w-full flex items-center justify-center gap-3 border border-gray-200 rounded-2xl py-3 text-sm font-semibold text-gray-700 bg-white transition-all duration-150 mb-5"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)', opacity: busy ? 0.6 : 1, cursor: busy ? 'not-allowed' : 'pointer' }}
                onMouseEnter={(e) => { if (!busy) (e.currentTarget as HTMLButtonElement).style.borderColor = '#d1d5db'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#e5e7eb'; }}
              >
                {oauthLoading
                  ? <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                  : <GoogleIcon />}
                {oauthLoading ? 'Redirecting…' : 'Continue with Google'}
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 mb-5">
                <div className="flex-1 h-px bg-gray-100" />
                <span className="text-xs font-bold text-gray-300 tracking-widest">OR</span>
                <div className="flex-1 h-px bg-gray-100" />
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-2xl mb-4">
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700 leading-snug">{error}</p>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div className="grid grid-cols-2 gap-3">
                    <Field icon={User}  type="text" placeholder="Full name"     value={name}  onChange={setName} />
                    <Field icon={Phone} type="tel"  placeholder="077 123 4567"  value={phone} onChange={setPhone} />
                  </div>
                )}

                <Field icon={Mail} type="email" placeholder="Email address" value={email} onChange={setEmail} />

                <div className="relative">
                  <Field
                    icon={Lock}
                    type={showPass ? 'text' : 'password'}
                    placeholder={mode === 'register' ? 'Min. 8 characters' : 'Password'}
                    value={password}
                    onChange={setPassword}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPass
                      ? <EyeOff className="w-4 h-4" />
                      : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {mode === 'login' && (
                  <div className="text-right -mt-1">
                    <Link
                      href="/forgot-password"
                      className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
                    >
                      Forgot password?
                    </Link>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-white text-sm font-bold transition-all duration-200 mt-2"
                  style={{
                    background: busy ? '#6b7280' : 'linear-gradient(135deg, #10b981, #059669)',
                    cursor: busy ? 'not-allowed' : 'pointer',
                    boxShadow: busy ? 'none' : '0 8px 24px rgba(16,185,129,0.35)',
                  }}
                >
                  {loading
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Please wait…</>
                    : <>{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight className="w-4 h-4" /></>}
                </button>
              </form>

              {/* Switch mode */}
              <p className="text-center text-sm text-gray-400 mt-6">
                {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                <button
                  type="button"
                  onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                  className="font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
                >
                  {mode === 'login' ? 'Sign up free' : 'Sign in'}
                </button>
              </p>

              {/* Terms */}
              <p
                suppressHydrationWarning
                className="text-center text-xs text-gray-300 mt-4 leading-relaxed"
              >
                By continuing you agree to our{' '}
                <Link href="/" className="underline hover:text-gray-400 transition-colors">Terms</Link>
                {' & '}
                <Link href="/" className="underline hover:text-gray-400 transition-colors">Privacy Policy</Link>
              </p>
            </div>
          </div>

          {/* Back link */}
          <div className="text-center mt-6">
            <Link
              href="/"
              className="text-sm text-emerald-700 hover:text-emerald-900 transition-colors font-medium"
            >
              ← Back to SLbooking
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  icon: Icon, type, placeholder, value, onChange,
}: {
  icon: React.ElementType;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none z-10" />
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-2xl bg-gray-50 text-gray-900 placeholder-gray-400 text-sm focus:outline-none transition-all"
        onFocus={(e) => {
          e.target.style.borderColor = '#10b981';
          e.target.style.background  = '#fff';
          e.target.style.boxShadow   = '0 0 0 3px rgba(16,185,129,0.15)';
        }}
        onBlur={(e) => {
          e.target.style.borderColor = '#e5e7eb';
          e.target.style.background  = '#f9fafb';
          e.target.style.boxShadow   = 'none';
        }}
      />
    </div>
  );
}
