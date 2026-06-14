import type { Metadata } from 'next'
import Businesses from '@/app/pages/market/Businesses'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Businesses for Sale in Sri Lanka',
  description:
    'Find businesses for sale across Sri Lanka on SLbooking. Browse verified business listings by district, industry, and price. Buy or sell a business with ease.',
  alternates: {
    canonical: '/market/businesses',
  },
}

export default function Page() {
  return <Businesses />
}


