import type { Metadata } from 'next'
import Repair from '@/app/pages/services/Repair'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Repair Services in Sri Lanka | SLbooking',
  description:
    'Find trusted repair professionals across Sri Lanka. Plumbing, electrical, AC, phone, vehicle repair and more. Compare prices, read reviews and book on SLbooking.',
  alternates: {
    canonical: '/services/repair',
  },
}

export default function Page() {
  return <Repair />
}
