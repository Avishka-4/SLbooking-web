'use client'

import { PlusCircle, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function PostAdSection() {
  const router = useRouter();

  return (
    <div className="bg-white rounded-2xl p-5 border border-border shadow-sm">
      <button
        onClick={() => router.push('/profile/create-ad')}
        className="w-full group relative overflow-hidden rounded-2xl p-6 text-center transition-all duration-300 hover:scale-[1.02] shadow-lg hover:shadow-xl"
        style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="relative">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
            <Upload className="h-8 w-8 text-white" />
          </div>
          <h3 className="text-white mb-1" style={{ fontWeight: 700, fontSize: '1.125rem' }}>Post an Ad</h3>
          <p className="text-white/90 text-xs">Share your listing with thousands</p>
          <div className="flex items-center justify-center gap-2 mt-4 text-white/80 text-xs">
            <PlusCircle className="h-4 w-4" />
            <span>Click to get started</span>
          </div>
        </div>
      </button>
    </div>
  );
}
