import type { Metadata } from 'next'
import Support from '@/app/pages/Support'

export const metadata: Metadata = {
  title: 'Contact Support',
  description:
    'Need help with SLbooking? Contact our support team for assistance with listings, payments, accounts, and more. We\'re here to help.',
  alternates: {
    canonical: '/support',
  },
}

export default function Page() {
  return <Support />
}

