import type { Metadata } from 'next'
import Home from '@/app/pages/Home'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: "SLbooking | Sri Lanka's #1 Marketplace for Rentals, Sales & Services",
  description:
    "Discover rentals, lifestyle services, businesses, and lands across Sri Lanka — all on SLbooking.",
  alternates: {
    canonical: '/',
  },
}

export default function Page() {
  return <Home />
}


