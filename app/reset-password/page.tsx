import { Suspense } from 'react'
import ResetPassword from '@/app/pages/ResetPassword'

export const metadata = {
  referrer: 'no-referrer',
  robots: { index: false, follow: false },
} as const;

export default function Page() {
  return (
    <Suspense>
      <ResetPassword />
    </Suspense>
  )
}
