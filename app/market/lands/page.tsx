import type { Metadata } from 'next'
import Lands from '@/app/pages/market/Lands'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Land for Sale in Sri Lanka',
  description:
    'Browse land for sale across all districts of Sri Lanka. Agricultural, residential, and commercial plots available. Find your ideal land on SLbooking.',
  alternates: {
    canonical: '/market/lands',
  },
}

export default function Page() {
  return <Lands />
}


