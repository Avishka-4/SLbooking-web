import type { Metadata } from 'next'
import AdPricing from '@/app/pages/AdPricing'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Advertise with SLbooking | Sponsored Ad Pricing',
  description:
    'Reach thousands of Sri Lankan buyers and sellers. View SLbooking\'s affordable sponsored ad packages and promote your listing or business today.',
  alternates: {
    canonical: '/ad-pricing',
  },
}

export default function Page() {
  return <AdPricing />
}


