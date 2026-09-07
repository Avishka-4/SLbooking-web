import type { Metadata } from 'next';

const FALLBACK_SITE_URL = 'https://slbooking.lk';

function normaliseSiteUrl(value: string | undefined) {
  try {
    const url = new URL(value || FALLBACK_SITE_URL);
    const isLocalhost = url.hostname === 'localhost' || url.hostname === '127.0.0.1';

    if (process.env.NODE_ENV === 'production' && isLocalhost) {
      return FALLBACK_SITE_URL;
    }

    return url.origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export const SITE_URL = normaliseSiteUrl(process.env.NEXT_PUBLIC_APP_URL);
export const SITE_NAME = 'SLbooking';
export const SITE_NAME_WITH_LOCATION = 'SLbooking Sri Lanka';
export const SITE_DESCRIPTION =
  'Find repair services, lifestyle and clothing rentals, hotels, restaurants, banquet halls, and land across Sri Lanka on the SLbooking local marketplace.';
export const SOCIAL_IMAGE_PATH = '/opengraph-image';

export function absoluteUrl(path = '/') {
  return new URL(path, `${SITE_URL}/`).toString();
}

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  absoluteTitle?: boolean;
};

export function createPageMetadata({
  title,
  description,
  path,
  keywords,
  absoluteTitle = false,
}: PageMetadataOptions): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    alternates: {
      canonical: path,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: 'en_LK',
      url: path,
      siteName: SITE_NAME_WITH_LOCATION,
      title: fullTitle,
      description,
      images: [
        {
          url: SOCIAL_IMAGE_PATH,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME_WITH_LOCATION} marketplace`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [SOCIAL_IMAGE_PATH],
    },
  };
}

type CollectionSchemaOptions = {
  name: string;
  description: string;
  path: string;
  parentName: string;
  parentPath: string;
  about: string[];
};

export function createCollectionSchema({
  name,
  description,
  path,
  parentName,
  parentPath,
  about,
}: CollectionSchemaOptions) {
  const pageUrl = absoluteUrl(path);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name,
        description,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: about.map((name) => ({ '@type': 'Thing', name })),
        inLanguage: 'en-LK',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: absoluteUrl('/'),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: parentName,
            item: absoluteUrl(parentPath),
          },
          {
            '@type': 'ListItem',
            position: 3,
            name,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}
