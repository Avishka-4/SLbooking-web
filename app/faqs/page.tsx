import type { Metadata } from 'next'
import FAQs from '@/app/pages/FAQs'
import { createPageMetadata } from '@/app/lib/seo'

export const metadata = createPageMetadata({
  title: 'Frequently Asked Questions',
  description:
    'Get answers to common questions about buying, selling, renting, and using services on SLbooking — Sri Lanka\'s online marketplace.',
  path: '/faqs',
});

export default function Page() {
  return <FAQs />
}

