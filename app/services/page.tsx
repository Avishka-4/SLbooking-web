import type { Metadata } from 'next'
import Services from '@/app/pages/Services'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Services in Sri Lanka | Rentals, Lifestyle & Tutoring',
  description:
    'Explore a wide range of services in Sri Lanka on SLbooking — item rentals, lifestyle services, and tutoring. Book trusted local service providers near you.',
  alternates: {
    canonical: '/services',
  },
}

export default function Page() {
  return <Services />
}


