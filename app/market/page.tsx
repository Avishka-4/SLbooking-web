import type { Metadata } from 'next'
import Market from '@/app/pages/Market'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Marketplace | Buy & Sell in Sri Lanka',
  description:
    'Browse Sri Lanka\'s online marketplace. Find businesses, lands, and vehicles for sale across all districts. Post your listing and reach thousands of buyers on SLbooking.',
  alternates: {
    canonical: '/market',
  },
}

export default function Page() {
  return <Market />
}


