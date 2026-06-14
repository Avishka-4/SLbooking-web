import type { Metadata } from 'next'
import Home from '@/app/pages/Home'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: "SLbooking | Sri Lanka's #1 Marketplace for Rentals, Sales & Services",
  description:
    "Discover Sri Lanka's top online marketplace. Buy, sell, or rent properties, vehicles, businesses, and book lifestyle services, tutoring, and rentals — all on SLbooking.",
  alternates: {
    canonical: '/',
  },
}

export default function Page() {
  return <Home />
}


