import type { Metadata } from 'next'
import Services from '@/app/pages/Services'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Services in Sri Lanka | Rentals & Lifestyle',
  description:
    'Explore rentals and lifestyle services in Sri Lanka on SLbooking. Find trusted local providers near you.',
  alternates: {
    canonical: '/services',
  },
}

export default function Page() {
  return <Services />
}


