import type { Metadata } from 'next'
import Blogs from '@/app/pages/Blogs'
import { createPageMetadata } from '@/app/lib/seo'

export const metadata = createPageMetadata({
  title: 'Sri Lanka Marketplace Blog, Stories & Guides',
  description:
    'Read the latest tips, news, and guides from SLbooking. Discover buying and selling advice, service guides, and market updates for Sri Lanka.',
  path: '/blogs',
});

export default function Page() {
  return <Blogs />
}

