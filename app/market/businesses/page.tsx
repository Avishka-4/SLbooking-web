import { JsonLd } from '@/app/components/JsonLd';
import { createCollectionSchema, createPageMetadata } from '@/app/lib/seo';
import Businesses from '@/app/pages/market/Businesses';

const description =
  'Discover hotels, restaurants, and banquet halls across Sri Lanka. Compare locations, capacity, amenities, cuisine, and advertised prices on SLbooking.';

export const metadata = createPageMetadata({
  title: 'Hotels, Restaurants & Banquet Halls in Sri Lanka',
  description,
  path: '/market/businesses',
  keywords: ['hotels Sri Lanka', 'restaurants Sri Lanka', 'banquet halls Sri Lanka', 'event venues Sri Lanka'],
});

const schema = createCollectionSchema({
  name: 'Hotels, Restaurants and Banquet Halls in Sri Lanka',
  description,
  path: '/market/businesses',
  parentName: 'Market',
  parentPath: '/market',
  about: ['Hotels', 'Restaurants', 'Banquet halls', 'Event venues'],
});

export default function Page() {
  return (
    <>
      <JsonLd data={schema} />
      <Businesses />
    </>
  );
}
