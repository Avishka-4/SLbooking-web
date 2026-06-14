'use client'

import { useState, useEffect } from 'react';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { sriLankaDistricts } from '../../utils/districts';
import {
  User, MapPin, Phone, Mail, FileText, Save, ArrowLeft, Camera,
  Shield, Bell, Globe, Lock, Eye, EyeOff, CheckCircle, ChevronRight,
  Instagram, Linkedin, Facebook, Link2, Trash2, AlertCircle, Sun
} from 'lucide-react';

type Tab = 'personal' | 'security' | 'notifications' | 'social';

const tabs: { key: Tab; label: string; icon: React.ReactNode; desc: string }[] = [
  { key: 'personal', label: 'Personal Info', icon: <User className="h-4 w-4" />, desc: 'Name, photo, bio & contact' },
  { key: 'security', label: 'Security', icon: <Lock className="h-4 w-4" />, desc: 'Password & verification' },
  { key: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" />, desc: 'Email & push alerts' },
  { key: 'social', label: 'Social Links', icon: <Globe className="h-4 w-4" />, desc: 'Your public profiles' },
];

function FocusInput({
  label, icon, name, type = 'text', value, onChange, placeholder, hint
}: {
  label: string; icon: React.ReactNode; name: string; type?: string;
  value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string; hint?: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <label className="block text-sm mb-1.5" style={{ fontWeight: 600, color: '#374151' }}>{label}</label>
      <div
        className="flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all duration-200 bg-white"
        style={{
          borderColor: focused ? '#10b981' : '#e5e7eb',
          boxShadow: focused ? '0 0 0 4px rgba(16,185,129,0.1)' : 'none',
        }}
      >
        <span style={{ color: focused ? '#10b981' : '#9ca3af', transition: 'color 0.2s' }}>{icon}</span>
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-sm"
        />
      </div>
      {hint && <p className="text-xs text-gray-400 mt-1.5 pl-1">{hint}</p>}
    </div>
  );
}

function Toggle({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-50 last:border-0">
      <div>
        <p className="text-sm text-gray-800" style={{ fontWeight: 500 }}>{label}</p>
        <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
      </div>
      <button
        type="button"
        onClick={onChange}
        className="relative w-12 h-6 rounded-full transition-all duration-300 flex-shrink-0"
        style={{ background: checked ? 'linear-gradient(135deg, #10b981, #059669)' : '#e5e7eb' }}
      >
        <span
          className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-300"
          style={{ left: checked ? '26px' : '2px' }}
        />
      </button>
    </div>
  );
}

export default function EditProfile() {
  const { user, isLoggedIn, isReady, updateProfile } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('personal');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [focusedSocial, setFocusedSocial] = useState<string | null>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteStep, setDeleteStep] = useState(1);
  const [deleteVerification, setDeleteVerification] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [showDeletePassword, setShowDeletePassword] = useState(false);

  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    location: user?.location ?? '',
    bio: user?.bio ?? '',
    website: '',
    instagram: '',
    linkedin: '',
    facebook: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Sync form when user data loads (e.g. on hard refresh)
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: user.name ?? prev.name,
        email: user.email ?? prev.email,
        phone: user.phone ?? prev.phone,
        location: user.location ?? prev.location,
        bio: user.bio ?? prev.bio,
      }));
    }
  }, [user?.id]);

  const [notifications, setNotifications] = useState({
    emailBookings: true,
    emailMessages: true,
    emailPromotions: false,
    pushBookings: true,
    pushMessages: true,
    pushReminders: true,
    smsAlerts: false,
  });

  useEffect(() => {
    if (isReady && !isLoggedIn) router.push('/login');
  }, [isReady, isLoggedIn, router]);

  if (!isReady) return null;
  if (!user) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setSaved(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError('');
    setSaving(true);
    try {
      let avatarUrl: string | undefined;

      if (imageFile) {
        const formData = new FormData();
        formData.append('file', imageFile);
        const res = await fetch('/api/upload/avatar', { method: 'POST', body: formData });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.error?.message ?? 'Avatar upload failed');
        }
        const { public_url } = await res.json();
        avatarUrl = public_url;
      }

      await updateProfile({
        name: form.name,
        phone: form.phone,
        location: form.location,
        bio: form.bio,
        ...(avatarUrl ? { avatar: avatarUrl } : {}),
      });

      setImageFile(null);
      setProfileImage(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 4000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const toggleNotif = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (1MB = 1,048,576 bytes)
    const maxSize = 1 * 1024 * 1024; // 1MB in bytes
    if (file.size > maxSize) {
      setImageError('Image size must be less than 1MB. Please choose a smaller file.');
      setProfileImage(null);
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      setImageError('Please upload a valid image file (JPG, PNG, etc.)');
      setProfileImage(null);
      return;
    }

    // Clear any previous errors
    setImageError(null);
    setImageFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfileImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(180deg, #f0fdf4 0%, #f8fffe 60%, #ffffff 100%)' }}>
      <Header />

      {/* Hero Banner */}
      <div className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 40%, #10b981 100%)', height: '180px' }}>
        {/* Decorative circles */}
        <div className="absolute -top-10 -right-10 w-56 h-56 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #6ee7b7, transparent)' }} />
        <div className="absolute -bottom-12 -left-6 w-48 h-48 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #34d399, transparent)' }} />
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full opacity-5" style={{ background: 'radial-gradient(circle, #a7f3d0, transparent)' }} />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-end pb-4">
          <button
            onClick={() => router.push('/profile')}
            className="flex items-center gap-2 text-sm text-emerald-200 hover:text-white transition-colors mb-1"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Profile
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Avatar card — overlapping the banner */}
        <div className="relative -mt-14 mb-8">
          <div className="bg-white rounded-3xl shadow-lg border border-emerald-100 p-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              {/* Avatar */}
              <div className="relative flex-shrink-0 group">
                {(profileImage || user.avatar) ? (
                  <img
                    src={profileImage || user.avatar!}
                    alt={user.name}
                    className="w-28 h-28 rounded-3xl object-cover shadow-xl border-4 border-white"
                    style={{ boxShadow: '0 8px 32px rgba(16,185,129,0.35)' }}
                  />
                ) : (
                <div
                  className="w-28 h-28 rounded-3xl flex items-center justify-center text-white shadow-xl border-4 border-white"
                  style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)',
                    fontSize: '2.5rem',
                    fontWeight: 800,
                    boxShadow: '0 8px 32px rgba(16,185,129,0.35)',
                  }}
                >
                  {form.name.charAt(0) || user.name.charAt(0)}
                </div>
                )}
                <button
                  type="button"
                  className="absolute inset-0 w-28 h-28 rounded-3xl flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  style={{ background: 'rgba(6,79,59,0.75)' }}
                >
                  <Camera className="h-6 w-6 text-white" />
                  <span className="text-white text-xs" style={{ fontWeight: 600 }}>Change</span>
                </button>
                <div
                  className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl flex items-center justify-center border-2 border-white shadow-md"
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
                >
                  <Camera className="h-3.5 w-3.5 text-white" />
                </div>
              </div>

              {/* Name & Meta */}
              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-gray-900" style={{ fontWeight: 800, fontSize: '1.5rem' }}>{user.name}</h1>
                <p className="text-gray-400 text-sm mt-1">{user.email}</p>
                <div className="flex items-center gap-3 mt-3 flex-wrap justify-center sm:justify-start">
                  <span className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100" style={{ fontWeight: 600 }}>
                    <CheckCircle className="h-3.5 w-3.5" /> Verified Host
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                    <MapPin className="h-3 w-3 text-emerald-400" /> {user.location}
                  </span>
                  <span className="text-xs text-gray-400 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                    Member since {user.joinedDate}
                  </span>
                </div>
              </div>

              {/* Quick save */}
              {saved && (
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-emerald-700 text-sm" style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', fontWeight: 600 }}>
                  <CheckCircle className="h-4 w-4" />
                  Saved successfully!
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Tabs */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
              <div className="p-4 border-b border-emerald-50">
                <p className="text-xs text-gray-400 uppercase tracking-wider" style={{ fontWeight: 600 }}>Settings</p>
              </div>
              <nav className="p-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200 text-left mb-1"
                    style={{
                      background: activeTab === tab.key ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent',
                      color: activeTab === tab.key ? '#fff' : '#6b7280',
                      boxShadow: activeTab === tab.key ? '0 4px 12px rgba(16,185,129,0.25)' : 'none',
                    }}
                    onMouseEnter={(e) => { if (activeTab !== tab.key) (e.currentTarget as HTMLElement).style.background = '#f0fdf4'; }}
                    onMouseLeave={(e) => { if (activeTab !== tab.key) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                  >
                    <span className="flex-shrink-0">{tab.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm" style={{ fontWeight: activeTab === tab.key ? 600 : 500 }}>{tab.label}</p>
                      <p className="text-xs opacity-70 truncate mt-0.5">{tab.desc}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 opacity-50 flex-shrink-0" />
                  </button>
                ))}
              </nav>

              {/* Danger zone */}
              <div className="p-4 border-t border-red-50 mx-2 mb-2">
                <button 
                  onClick={() => {
                    setShowDeleteModal(true);
                    setDeleteStep(1);
                    setDeleteVerification('');
                    setDeletePassword('');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-red-500 text-sm hover:bg-red-50 transition-colors" 
                  style={{ fontWeight: 500 }}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Account
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <form onSubmit={handleSave}>

              {/* ── Personal Info Tab ── */}
              {activeTab === 'personal' && (
                <div className="space-y-6">
                  {/* Profile Photo Upload Card */}
                  <div className="bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-50 flex items-center gap-3" style={{ background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)' }}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                        <Camera className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h2 className="text-gray-900" style={{ fontWeight: 700 }}>Profile Photo</h2>
                        <p className="text-xs text-gray-400">Upload your profile picture (Max 1MB)</p>
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex flex-col sm:flex-row items-center gap-6">
                        {/* Preview */}
                        <div className="relative flex-shrink-0">
                          {(profileImage || user.avatar) ? (
                            <img
                              src={profileImage || user.avatar!}
                              alt="Profile preview"
                              className="w-32 h-32 rounded-3xl object-cover border-4 border-emerald-100 shadow-lg"
                            />
                          ) : (
                            <div
                              className="w-32 h-32 rounded-3xl flex items-center justify-center text-white border-4 border-emerald-100 shadow-lg"
                              style={{
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)',
                                fontSize: '3rem',
                                fontWeight: 800,
                              }}
                            >
                              {form.name.charAt(0) || user.name.charAt(0)}
                            </div>
                          )}
                        </div>

                        {/* Upload Controls */}
                        <div className="flex-1 w-full">
                          <input
                            type="file"
                            id="profile-photo-upload"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                          <label
                            htmlFor="profile-photo-upload"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-white text-sm cursor-pointer transition-all shadow-md hover:shadow-lg hover:opacity-95"
                            style={{ background: 'linear-gradient(135deg, #10b981, #059669)', fontWeight: 600 }}
                          >
                            <Camera className="h-4 w-4" />
                            Choose Photo
                          </label>
                          
                          {profileImage && (
                            <button
                              type="button"
                              onClick={() => {
                                setProfileImage(null);
                                setImageFile(null);
                                setImageError(null);
                              }}
                              className="ml-3 px-4 py-3 rounded-2xl text-sm border-2 border-gray-200 hover:border-red-300 hover:bg-red-50 hover:text-red-600 transition-all text-gray-500"
                              style={{ fontWeight: 500 }}
                            >
                              Remove
                            </button>
                          )}

                          <div className="mt-4">
                            <p className="text-xs text-gray-500 mb-1">• Maximum file size: 1MB</p>
                            <p className="text-xs text-gray-500 mb-1">• Supported formats: JPG, PNG, GIF, WebP</p>
                            <p className="text-xs text-gray-500">• Recommended: Square image, at least 400x400px</p>
                          </div>

                          {/* Error Message */}
                          {imageError && (
                            <div className="mt-4 flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                              <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                              <p className="text-sm text-red-700" style={{ fontWeight: 500 }}>{imageError}</p>
                            </div>
                          )}

                          {/* Success Message */}
                          {profileImage && !imageError && (
                            <div className="mt-4 flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl">
                              <CheckCircle className="h-4 w-4 text-emerald-600" />
                              <p className="text-sm text-emerald-700" style={{ fontWeight: 500 }}>Photo ready — click Save Changes to apply.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Basic Info Card */}
                  <div className="bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-50 flex items-center gap-3" style={{ background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)' }}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                        <User className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h2 className="text-gray-900" style={{ fontWeight: 700 }}>Basic Information</h2>
                        <p className="text-xs text-gray-400">Your name and contact details</p>
                      </div>
                    </div>
                    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <FocusInput label="Full Name" icon={<User className="h-4 w-4" />} name="name" value={form.name} onChange={handleChange} placeholder="Your full name" />
                      <FocusInput label="Email Address" icon={<Mail className="h-4 w-4" />} name="email" type="email" value={form.email} onChange={handleChange} placeholder="your@email.com" hint="Used for login & notifications" />
                      <FocusInput label="Phone Number" icon={<Phone className="h-4 w-4" />} name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+94 71 234 5678" />
                      <FocusInput label="Location" icon={<MapPin className="h-4 w-4" />} name="location" value={form.location} onChange={handleChange} placeholder="City, Sri Lanka" hint="Shown on your public profile" />
                    </div>
                  </div>

                  {/* Bio Card */}
                  <div className="bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-50 flex items-center gap-3" style={{ background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)' }}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                        <FileText className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h2 className="text-gray-900" style={{ fontWeight: 700 }}>About You</h2>
                        <p className="text-xs text-gray-400">Tell the community about yourself</p>
                      </div>
                    </div>
                    <div className="p-6">
                      <div
                        className="rounded-2xl border-2 transition-all duration-200"
                        style={{ borderColor: '#e5e7eb' }}
                        onFocusCapture={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#10b981'; (e.currentTarget as HTMLElement).style.boxShadow = '0 0 0 4px rgba(16,185,129,0.1)'; }}
                        onBlurCapture={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#e5e7eb'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
                      >
                        <textarea
                          name="bio"
                          value={form.bio}
                          onChange={handleChange}
                          rows={5}
                          maxLength={300}
                          placeholder="Share your story — your interests, what you offer, and what makes you unique as a host on SLbooking…"
                          className="w-full px-5 py-4 bg-transparent text-gray-800 placeholder-gray-400 focus:outline-none text-sm resize-none leading-relaxed"
                        />
                        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
                          <span className="text-xs text-gray-400">Be genuine — guests love authentic hosts!</span>
                          <span className="text-xs" style={{ color: form.bio.length > 270 ? '#ef4444' : '#9ca3af', fontWeight: 500 }}>
                            {form.bio.length}/300
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Website */}
                  <div className="bg-white rounded-3xl shadow-sm border border-emerald-100 p-6">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                        <Link2 className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h2 className="text-gray-900" style={{ fontWeight: 700 }}>Website</h2>
                        <p className="text-xs text-gray-400">Optional personal or business site</p>
                      </div>
                    </div>
                    <FocusInput label="Website URL" icon={<Globe className="h-4 w-4" />} name="website" value={form.website} onChange={handleChange} placeholder="https://yourwebsite.com" hint="Displayed on your public profile" />
                  </div>
                </div>
              )}

              {/* ── Security Tab ── */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  {/* Change Password */}
                  <div className="bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-50 flex items-center gap-3" style={{ background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)' }}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                        <Lock className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h2 className="text-gray-900" style={{ fontWeight: 700 }}>Change Password</h2>
                        <p className="text-xs text-gray-400">Use a strong, unique password</p>
                      </div>
                    </div>
                    <div className="p-6 space-y-5">
                      {/* Current password */}
                      <div>
                        <label className="block text-sm mb-1.5" style={{ fontWeight: 600, color: '#374151' }}>Current Password</label>
                        <div
                          className="flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all bg-white"
                          style={{ borderColor: '#e5e7eb' }}
                          onFocusCapture={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#10b981'; (e.currentTarget as HTMLElement).style.boxShadow = '0 0 0 4px rgba(16,185,129,0.1)'; }}
                          onBlurCapture={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#e5e7eb'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
                        >
                          <Lock className="h-4 w-4 text-gray-400" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            name="currentPassword"
                            value={form.currentPassword}
                            onChange={handleChange}
                            placeholder="Enter current password"
                            className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-sm"
                          />
                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-gray-400 hover:text-gray-600">
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-sm mb-1.5" style={{ fontWeight: 600, color: '#374151' }}>New Password</label>
                          <div
                            className="flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all bg-white"
                            style={{ borderColor: '#e5e7eb' }}
                            onFocusCapture={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#10b981'; (e.currentTarget as HTMLElement).style.boxShadow = '0 0 0 4px rgba(16,185,129,0.1)'; }}
                            onBlurCapture={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#e5e7eb'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
                          >
                            <Shield className="h-4 w-4 text-gray-400" />
                            <input
                              type={showNewPassword ? 'text' : 'password'}
                              name="newPassword"
                              value={form.newPassword}
                              onChange={handleChange}
                              placeholder="New password"
                              className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-sm"
                            />
                            <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="text-gray-400 hover:text-gray-600">
                              {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm mb-1.5" style={{ fontWeight: 600, color: '#374151' }}>Confirm Password</label>
                          <div
                            className="flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all bg-white"
                            style={{ borderColor: '#e5e7eb' }}
                            onFocusCapture={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#10b981'; (e.currentTarget as HTMLElement).style.boxShadow = '0 0 0 4px rgba(16,185,129,0.1)'; }}
                            onBlurCapture={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#e5e7eb'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
                          >
                            <Shield className="h-4 w-4 text-gray-400" />
                            <input
                              type="password"
                              name="confirmPassword"
                              value={form.confirmPassword}
                              onChange={handleChange}
                              placeholder="Repeat new password"
                              className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-sm"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Password strength bar */}
                      {form.newPassword && (
                        <div>
                          <div className="flex gap-1.5 mb-1.5">
                            {[1, 2, 3, 4].map((i) => (
                              <div
                                key={i}
                                className="flex-1 h-1.5 rounded-full transition-all duration-300"
                                style={{
                                  background: form.newPassword.length >= i * 3
                                    ? (form.newPassword.length >= 12 ? '#10b981' : form.newPassword.length >= 8 ? '#f59e0b' : '#ef4444')
                                    : '#e5e7eb'
                                }}
                              />
                            ))}
                          </div>
                          <p className="text-xs" style={{ color: form.newPassword.length >= 12 ? '#10b981' : form.newPassword.length >= 8 ? '#d97706' : '#ef4444' }}>
                            {form.newPassword.length >= 12 ? 'Strong password' : form.newPassword.length >= 8 ? 'Good — add symbols to strengthen' : 'Too short — use at least 8 characters'}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Verification */}
                  <div className="bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-50 flex items-center gap-3" style={{ background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)' }}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                        <Shield className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h2 className="text-gray-900" style={{ fontWeight: 700 }}>Identity Verification</h2>
                        <p className="text-xs text-gray-400">Build trust with verified credentials</p>
                      </div>
                    </div>
                    <div className="p-6 space-y-3">
                      {[
                        { label: 'Email Address', verified: true, icon: <Mail className="h-4 w-4" /> },
                        { label: 'Phone Number', verified: true, icon: <Phone className="h-4 w-4" /> },
                        { label: 'Government ID', verified: false, icon: <Shield className="h-4 w-4" /> },
                        { label: 'Profile Photo', verified: false, icon: <User className="h-4 w-4" /> },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center gap-4 p-4 rounded-2xl border border-gray-100 hover:border-emerald-100 transition-colors">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: item.verified ? '#ecfdf5' : '#f9fafb', color: item.verified ? '#10b981' : '#9ca3af' }}>
                            {item.icon}
                          </div>
                          <span className="flex-1 text-sm text-gray-700" style={{ fontWeight: 500 }}>{item.label}</span>
                          {item.verified ? (
                            <span className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full" style={{ fontWeight: 600 }}>
                              <CheckCircle className="h-3 w-3" /> Verified
                            </span>
                          ) : (
                            <button type="button" className="text-xs text-white px-3 py-1.5 rounded-full transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', fontWeight: 600 }}>
                              Verify Now
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Notifications Tab ── */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  {[
                    {
                      title: 'Email Notifications',
                      icon: <Mail className="h-4 w-4 text-white" />,
                      desc: 'Notifications sent to your email',
                      items: [
                        { key: 'emailBookings' as const, label: 'Booking Confirmations', desc: 'When a booking is made or updated' },
                        { key: 'emailMessages' as const, label: 'New Messages', desc: 'When someone sends you a message' },
                        { key: 'emailPromotions' as const, label: 'Deals & Promotions', desc: 'SLbooking offers and featured listings' },
                      ],
                    },
                    {
                      title: 'Push Notifications',
                      icon: <Bell className="h-4 w-4 text-white" />,
                      desc: 'Browser & device push alerts',
                      items: [
                        { key: 'pushBookings' as const, label: 'Booking Alerts', desc: 'Instant alerts for new bookings' },
                        { key: 'pushMessages' as const, label: 'Message Alerts', desc: 'Real-time message notifications' },
                        { key: 'pushReminders' as const, label: 'Check-in Reminders', desc: '24-hour reminders before check-in' },
                      ],
                    },
                    {
                      title: 'SMS Notifications',
                      icon: <Phone className="h-4 w-4 text-white" />,
                      desc: 'Texts sent to your mobile number',
                      items: [
                        { key: 'smsAlerts' as const, label: 'Critical Alerts via SMS', desc: 'Only urgent booking-related texts' },
                      ],
                    },
                  ].map((group) => (
                    <div key={group.title} className="bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
                      <div className="px-6 py-5 border-b border-gray-50 flex items-center gap-3" style={{ background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)' }}>
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                          {group.icon}
                        </div>
                        <div>
                          <h2 className="text-gray-900" style={{ fontWeight: 700 }}>{group.title}</h2>
                          <p className="text-xs text-gray-400">{group.desc}</p>
                        </div>
                      </div>
                      <div className="px-6">
                        {group.items.map((item) => (
                          <Toggle
                            key={item.key}
                            label={item.label}
                            desc={item.desc}
                            checked={notifications[item.key]}
                            onChange={() => toggleNotif(item.key)}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── Social Links Tab ── */}
              {activeTab === 'social' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-50 flex items-center gap-3" style={{ background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)' }}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                        <Globe className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h2 className="text-gray-900" style={{ fontWeight: 700 }}>Social Profiles</h2>
                        <p className="text-xs text-gray-400">Link your public social accounts</p>
                      </div>
                    </div>
                    <div className="p-6 space-y-5">
                      {[
                        { name: 'instagram', label: 'Instagram', icon: <Instagram className="h-5 w-5" />, placeholder: '@yourhandle', color: '#e1306c', bg: '#fce4ec' },
                        { name: 'linkedin', label: 'LinkedIn', icon: <Linkedin className="h-5 w-5" />, placeholder: 'linkedin.com/in/yourprofile', color: '#0a66c2', bg: '#e8f0fe' },
                        { name: 'facebook', label: 'Facebook', icon: <Facebook className="h-5 w-5" />, placeholder: 'facebook.com/yourpage', color: '#1877f2', bg: '#e8f4fd' },
                        { name: 'website', label: 'Personal Website', icon: <Link2 className="h-5 w-5" />, placeholder: 'https://yoursite.com', color: '#10b981', bg: '#ecfdf5' },
                      ].map((social) => {
                        const focused = focusedSocial === social.name;
                        return (
                          <div key={social.name}>
                            <label className="block text-sm mb-1.5" style={{ fontWeight: 600, color: '#374151' }}>{social.label}</label>
                            <div
                              className="flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all duration-200 bg-white"
                              style={{
                                borderColor: focused ? social.color : '#e5e7eb',
                                boxShadow: focused ? `0 0 0 4px ${social.color}1a` : 'none',
                              }}
                            >
                              <span className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: social.bg, color: social.color }}>
                                {social.icon}
                              </span>
                              <input
                                type="text"
                                name={social.name}
                                value={form[social.name as keyof typeof form]}
                                onChange={handleChange}
                                placeholder={social.placeholder}
                                onFocus={() => setFocusedSocial(social.name)}
                                onBlur={() => setFocusedSocial(null)}
                                className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-sm"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Privacy note */}
                  <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-100 rounded-2xl">
                    <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-700">Social links are visible on your public profile. Only add accounts you're comfortable sharing with the SLbooking community.</p>
                  </div>
                </div>
              )}

              {/* Save Button */}
              <div className="mt-6 flex items-center gap-3 flex-wrap">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl text-white text-sm transition-all shadow-lg hover:shadow-xl hover:opacity-95 disabled:opacity-60"
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)', fontWeight: 600, boxShadow: '0 6px 20px rgba(16,185,129,0.35)' }}
                >
                  {saving ? (
                    <><span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" /> Saving…</>
                  ) : (
                    <><Save className="h-4 w-4" /> Save Changes</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/profile')}
                  className="px-6 py-3.5 rounded-2xl text-sm border-2 border-gray-200 hover:border-emerald-200 hover:bg-emerald-50 transition-all text-gray-500"
                  style={{ fontWeight: 500 }}
                >
                  Cancel
                </button>
                {saved && (
                  <span className="flex items-center gap-2 text-sm text-emerald-600" style={{ fontWeight: 600 }}>
                    <CheckCircle className="h-4 w-4" /> All changes saved!
                  </span>
                )}
                {saveError && (
                  <span className="flex items-center gap-2 text-sm text-red-600">
                    {saveError}
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      <Footer />

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)' }}>
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-in" style={{ animation: 'scaleIn 0.3s ease-out' }}>
            
            {/* Step 1: Warning */}
            {deleteStep === 1 && (
              <>
                <div className="p-8 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #fee2e2, #fecaca)' }}>
                    <AlertCircle className="h-10 w-10 text-red-500" />
                  </div>
                  <h2 className="text-gray-900 mb-3" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Wait! Are you sure?</h2>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    Deleting your account is <strong className="text-red-600">permanent and irreversible</strong>. You'll lose:
                  </p>
                  
                  <div className="bg-red-50 rounded-2xl p-5 mb-6 text-left border-2 border-red-100">
                    <ul className="space-y-3">
                      {[
                        'All your posted ads and listings',
                        'Your booking history and reviews',
                        'Saved favorites and preferences',
                        'Messages and conversations',
                        'Profile data and verification status'
                      ].map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-red-700">
                          <Trash2 className="h-4 w-4 flex-shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl mb-6">
                    <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-800 text-left">
                      <strong>Consider alternatives:</strong> You can temporarily disable your account, hide your listings, or just sign out instead.
                    </p>
                  </div>
                </div>

                <div className="px-8 pb-8 flex gap-3">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="flex-1 px-6 py-3.5 rounded-2xl text-sm border-2 transition-all shadow-sm hover:shadow-md"
                    style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', fontWeight: 600, borderColor: 'transparent' }}
                  >
                    Keep My Account
                  </button>
                  <button
                    onClick={() => setDeleteStep(2)}
                    className="flex-1 px-6 py-3.5 rounded-2xl text-sm border-2 border-red-200 hover:bg-red-50 hover:border-red-300 transition-all text-red-600"
                    style={{ fontWeight: 600 }}
                  >
                    Continue Anyway
                  </button>
                </div>
              </>
            )}

            {/* Step 2: Type Verification */}
            {deleteStep === 2 && (
              <>
                <div className="p-8">
                  <div className="w-16 h-16 mx-auto mb-5 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)' }}>
                    <Shield className="h-8 w-8 text-amber-600" />
                  </div>
                  <h2 className="text-gray-900 mb-3 text-center" style={{ fontSize: '1.5rem', fontWeight: 800 }}>Verify It's Really You</h2>
                  <p className="text-gray-600 mb-6 text-center text-sm">
                    To confirm you want to delete your account, please type the following phrase exactly:
                  </p>

                  <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-2xl p-5 mb-5 border-2 border-red-200">
                    <p className="text-center text-red-700 font-mono tracking-wide select-all" style={{ fontSize: '1.125rem', fontWeight: 700 }}>
                      DELETE MY ACCOUNT
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm mb-2 text-gray-700" style={{ fontWeight: 600 }}>Type the phrase above:</label>
                    <input
                      type="text"
                      value={deleteVerification}
                      onChange={(e) => setDeleteVerification(e.target.value)}
                      placeholder="DELETE MY ACCOUNT"
                      className="w-full px-4 py-3.5 rounded-2xl border-2 focus:outline-none transition-all text-center font-mono"
                      style={{
                        borderColor: deleteVerification === 'DELETE MY ACCOUNT' ? '#10b981' : '#e5e7eb',
                        boxShadow: deleteVerification === 'DELETE MY ACCOUNT' ? '0 0 0 4px rgba(16,185,129,0.1)' : 'none'
                      }}
                    />
                    {deleteVerification && deleteVerification !== 'DELETE MY ACCOUNT' && (
                      <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Phrase doesn't match. Please type exactly as shown.
                      </p>
                    )}
                    {deleteVerification === 'DELETE MY ACCOUNT' && (
                      <p className="text-emerald-600 text-xs mt-2 flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Phrase verified!
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-8 pb-8 flex gap-3">
                  <button
                    onClick={() => {
                      setDeleteStep(1);
                      setDeleteVerification('');
                    }}
                    className="flex-1 px-6 py-3.5 rounded-2xl text-sm border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all text-gray-600"
                    style={{ fontWeight: 600 }}
                  >
                    Go Back
                  </button>
                  <button
                    onClick={() => deleteVerification === 'DELETE MY ACCOUNT' && setDeleteStep(3)}
                    disabled={deleteVerification !== 'DELETE MY ACCOUNT'}
                    className="flex-1 px-6 py-3.5 rounded-2xl text-sm transition-all"
                    style={{
                      background: deleteVerification === 'DELETE MY ACCOUNT' ? '#ef4444' : '#e5e7eb',
                      color: deleteVerification === 'DELETE MY ACCOUNT' ? '#fff' : '#9ca3af',
                      fontWeight: 600,
                      cursor: deleteVerification === 'DELETE MY ACCOUNT' ? 'pointer' : 'not-allowed',
                      opacity: deleteVerification === 'DELETE MY ACCOUNT' ? 1 : 0.6
                    }}
                  >
                    Next Step
                  </button>
                </div>
              </>
            )}

            {/* Step 3: Password Confirmation */}
            {deleteStep === 3 && (
              <>
                <div className="p-8">
                  <div className="w-16 h-16 mx-auto mb-5 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #fee2e2, #fecaca)' }}>
                    <Lock className="h-8 w-8 text-red-600" />
                  </div>
                  <h2 className="text-gray-900 mb-3 text-center" style={{ fontSize: '1.5rem', fontWeight: 800 }}>Final Security Check</h2>
                  <p className="text-gray-600 mb-6 text-center text-sm">
                    Enter your password to permanently delete your account
                  </p>

                  <div className="mb-6">
                    <label className="block text-sm mb-2 text-gray-700" style={{ fontWeight: 600 }}>Your Password:</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type={showDeletePassword ? 'text' : 'password'}
                        value={deletePassword}
                        onChange={(e) => setDeletePassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-11 pr-11 py-3.5 rounded-2xl border-2 border-gray-200 focus:border-red-400 focus:outline-none transition-all"
                        style={{ boxShadow: 'none' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowDeletePassword(!showDeletePassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showDeletePassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-red-50 border-2 border-red-200 rounded-xl">
                    <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div className="text-left">
                      <p className="text-sm text-red-800" style={{ fontWeight: 600 }}>This action cannot be undone!</p>
                      <p className="text-xs text-red-700 mt-1">Your account and all associated data will be permanently erased from our servers.</p>
                    </div>
                  </div>
                </div>

                <div className="px-8 pb-8 flex gap-3">
                  <button
                    onClick={() => {
                      setDeleteStep(2);
                      setDeletePassword('');
                    }}
                    className="flex-1 px-6 py-3.5 rounded-2xl text-sm border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all text-gray-600"
                    style={{ fontWeight: 600 }}
                  >
                    Go Back
                  </button>
                  <button
                    onClick={() => {
                      // Simulate account deletion
                      alert('Account deletion initiated. In a real app, this would delete your account permanently.');
                      setShowDeleteModal(false);
                      router.push('/');
                    }}
                    disabled={!deletePassword}
                    className="flex-1 px-6 py-3.5 rounded-2xl text-sm transition-all flex items-center justify-center gap-2"
                    style={{
                      background: deletePassword ? 'linear-gradient(135deg, #dc2626, #b91c1c)' : '#e5e7eb',
                      color: deletePassword ? '#fff' : '#9ca3af',
                      fontWeight: 700,
                      cursor: deletePassword ? 'pointer' : 'not-allowed',
                      opacity: deletePassword ? 1 : 0.6,
                      boxShadow: deletePassword ? '0 4px 14px rgba(220, 38, 38, 0.4)' : 'none'
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Forever
                  </button>
                </div>
              </>
            )}

          </div>
        </div>
      )}
    </div>
  );
}