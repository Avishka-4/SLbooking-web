import type { Metadata } from 'next'
import FAQs from '@/app/pages/FAQs'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Get answers to common questions about buying, selling, renting, and using services on SLbooking — Sri Lanka\'s online marketplace.',
  alternates: {
    canonical: '/faqs',
  },
}

export default function Page() {
  return <FAQs />
}

