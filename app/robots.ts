import { MetadataRoute } from 'next'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://slbooking.lk'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/market/',
          '/services/',
          '/listings/',
          '/blogs/',
          '/faqs',
          '/support',
        ],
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
          '/*.json$',
          '/*?*sort=',
          '/admin/',
        ],
      },
      // Slow down aggressive crawlers
      {
        userAgent: 'AhrefsBot',
        crawlDelay: 10,
      },
      {
        userAgent: 'SemrushBot',
        crawlDelay: 10,
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  }
}
