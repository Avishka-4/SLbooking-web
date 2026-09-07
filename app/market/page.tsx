import type { Metadata } from 'next'
import Market from '@/app/pages/Market'
import { createPageMetadata } from '@/app/lib/seo'

export const metadata = createPageMetadata({
  title: 'Hotels, Restaurants, Venues & Land in Sri Lanka',
  description:
    'Browse hotels, restaurants, banquet halls, and land listings across Sri Lanka. Search by category and district on SLbooking.',
  path: '/market',
});

export default function Page() {
  return <Market />
}


