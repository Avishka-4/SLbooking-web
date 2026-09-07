import { MetadataRoute } from 'next'
import { SITE_URL } from '@/app/lib/seo'

const BASE_URL = SITE_URL

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/auth/',
        '/uploads/messages/',
      ],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}
