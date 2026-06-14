import type { Metadata } from 'next'
import { Providers } from './providers'
import '@/styles/index.css'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://slbooking.lk'

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "SLbooking | Sri Lanka's Marketplace for Rentals, Sales & Services",
    template: '%s | SLbooking',
  },
  description:
    "SLbooking is Sri Lanka's trusted online marketplace to rent, buy, and sell properties, vehicles, businesses, and services. Find lands, vehicles, lifestyle services, rentals, and tutoring across Sri Lanka.",
  keywords: [
    'Sri Lanka marketplace',
    'rent in Sri Lanka',
    'buy property Sri Lanka',
    'land for sale Sri Lanka',
    'vehicles for sale Sri Lanka',
    'businesses for sale Sri Lanka',
    'tutoring Sri Lanka',
    'lifestyle services Sri Lanka',
    'rentals Sri Lanka',
    'SLbooking',
    'online marketplace LK',
  ],
  authors: [{ name: 'SLbooking', url: BASE_URL }],
  creator: 'SLbooking',
  publisher: 'SLbooking',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_LK',
    url: BASE_URL,
    siteName: 'SLbooking',
    title: "SLbooking | Sri Lanka's Marketplace for Rentals, Sales & Services",
    description:
      "SLbooking is Sri Lanka's trusted online marketplace to rent, buy, and sell properties, vehicles, and services.",
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: "SLbooking - Sri Lanka's Online Marketplace",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "SLbooking | Sri Lanka's Marketplace",
    description:
      'Rent, buy, and sell properties, vehicles, businesses, and services across Sri Lanka.',
    images: ['/og-image.png'],
  },
  alternates: {
    canonical: BASE_URL,
  },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: 'SLbooking',
      url: BASE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/logo.png`,
      },
      contactPoint: {
        '@type': 'ContactPoint',
        email: 'slbooking.lk@gmail.com',
        contactType: 'customer support',
        areaServed: 'LK',
        availableLanguage: ['English', 'Sinhala', 'Tamil'],
      },
      sameAs: [
        'https://web.facebook.com/profile.php?id=61590373036599',
        'https://www.instagram.com/slbooking.lk_mediaunit/',
        'https://www.linkedin.com/in/slbooking-mediaunit/',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      url: BASE_URL,
      name: 'SLbooking',
      description: "Sri Lanka's trusted online marketplace",
      publisher: { '@id': `${BASE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${BASE_URL}/market?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
