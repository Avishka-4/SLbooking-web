import type { Metadata } from 'next'
import Support from '@/app/pages/Support'
import { createPageMetadata } from '@/app/lib/seo'

export const metadata = createPageMetadata({
  title: 'Contact & Support',
  description:
    'Need help with SLbooking? Contact our support team for assistance with listings, payments, accounts, and more. We\'re here to help.',
  path: '/support',
});

export default function Page() {
  return <Support />
}

