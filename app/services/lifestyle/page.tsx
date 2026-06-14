import type { Metadata } from 'next'
import LifestyleServices from '@/app/pages/services/LifestyleServices'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Lifestyle Services in Sri Lanka',
  description:
    'Book lifestyle services in Sri Lanka — beauty, fitness, cleaning, photography, events, and more. Find trusted local professionals on SLbooking.',
  alternates: {
    canonical: '/services/lifestyle',
  },
}

export default function Page() {
  return <LifestyleServices />
}


