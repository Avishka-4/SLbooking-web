import type { Metadata } from 'next'
import Rentals from '@/app/pages/services/Rentals'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Item Rentals in Sri Lanka',
  description:
    'Rent equipment, tools, electronics, furniture, and more across Sri Lanka. Flexible short-term and long-term rental options available on SLbooking.',
  alternates: {
    canonical: '/services/rentals',
  },
}

export default function Page() {
  return <Rentals />
}


