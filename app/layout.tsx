import type { Metadata } from 'next';
import { JsonLd } from '@/app/components/JsonLd';
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_NAME_WITH_LOCATION,
  SITE_URL,
  SOCIAL_IMAGE_PATH,
  absoluteUrl,
} from '@/app/lib/seo';
import { Providers } from './providers';
import '@/styles/index.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: 'SLbooking Sri Lanka | Local Services, Hotels, Venues & Land',
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'SLbooking',
    'SL Booking Sri Lanka',
    'Sri Lanka marketplace',
    'repair services Sri Lanka',
    'lifestyle services Sri Lanka',
    'hotels and restaurants Sri Lanka',
    'banquet halls Sri Lanka',
    'land for sale Sri Lanka',
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'marketplace',
  referrer: 'origin-when-cross-origin',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: { canonical: '/' },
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
    url: '/',
    siteName: SITE_NAME_WITH_LOCATION,
    title: 'SLbooking Sri Lanka | Local Services, Hotels, Venues & Land',
    description: SITE_DESCRIPTION,
    images: [
      {
        url: SOCIAL_IMAGE_PATH,
        width: 1200,
        height: 630,
        alt: 'SLbooking Sri Lanka local marketplace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SLbooking Sri Lanka | Local Services, Hotels, Venues & Land',
    description: SITE_DESCRIPTION,
    images: [SOCIAL_IMAGE_PATH],
  },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: ['SL Booking', 'SLbooking.lk'],
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: absoluteUrl('/e33f22c8f57ac029d2b21b7b913303c58a34d5a4.png'),
      },
      description: SITE_DESCRIPTION,
      areaServed: { '@type': 'Country', name: 'Sri Lanka' },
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
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: 'SLbooking Sri Lanka',
      description: SITE_DESCRIPTION,
      inLanguage: 'en-LK',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-LK">
      <body>
        <JsonLd data={websiteSchema} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
