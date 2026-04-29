'use client'

import { AuthProvider } from '@/app/contexts/AuthContext'
import { AdminProvider } from '@/app/contexts/AdminContext'
import { LikedPostsProvider } from '@/app/contexts/LikedPostsContext'
import { ReviewsProvider } from '@/app/contexts/ReviewsContext'
import { Toaster } from '@/app/components/ui/sonner'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminProvider>
        <LikedPostsProvider>
          <ReviewsProvider>
            {children}
            <Toaster />
          </ReviewsProvider>
        </LikedPostsProvider>
      </AdminProvider>
    </AuthProvider>
  )
}
