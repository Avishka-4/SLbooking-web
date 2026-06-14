import type { Metadata } from 'next'
import Vehicles from '@/app/pages/market/Vehicles'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Vehicles for Sale in Sri Lanka',
  description:
    'Search cars, motorbikes, vans, and trucks for sale in Sri Lanka. Compare prices and contact sellers directly on SLbooking — Sri Lanka\'s vehicle marketplace.',
  alternates: {
    canonical: '/market/vehicles',
  },
}

export default function Page() {
  return <Vehicles />
}


