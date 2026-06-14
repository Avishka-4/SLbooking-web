import type { Metadata } from 'next'
import Blogs from '@/app/pages/Blogs'

export const metadata: Metadata = {
  title: 'Blog | Tips, News & Guides from SLbooking',
  description:
    'Read the latest tips, news, and guides from SLbooking. Discover buying and selling advice, service guides, and market updates for Sri Lanka.',
  alternates: {
    canonical: '/blogs',
  },
}

export default function Page() {
  return <Blogs />
}

