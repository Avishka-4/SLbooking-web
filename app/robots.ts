import { MetadataRoute } from 'next'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://slbooking.lk'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/login',
          '/forgot-password',
          '/reset-password',
          '/verify-email',
          '/profile/',
          '/messages',
          '/create-listing/',
          '/edit-listing/',
          '/ad-payment',
          '/slbk-portal-9x2m/',
          '/api/',
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  }
}
