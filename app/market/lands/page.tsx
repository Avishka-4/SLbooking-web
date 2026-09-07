import { JsonLd } from '@/app/components/JsonLd';
import { createCollectionSchema, createPageMetadata } from '@/app/lib/seo';
import Lands from '@/app/pages/market/Lands';

const description =
  'Browse land for sale or rent across Sri Lanka. Search residential, agricultural, and commercial land listings by district, town, price, and area.';

export const metadata = createPageMetadata({
  title: 'Land for Sale or Rent in Sri Lanka',
  description,
  path: '/market/lands',
  keywords: ['land for sale Sri Lanka', 'land for rent Sri Lanka', 'property Sri Lanka', 'agricultural land Sri Lanka'],
});

const schema = createCollectionSchema({
  name: 'Land for Sale or Rent in Sri Lanka',
  description,
  path: '/market/lands',
  parentName: 'Market',
  parentPath: '/market',
  about: ['Residential land', 'Agricultural land', 'Commercial land', 'Land for rent'],
});

export default function Page() {
  return (
    <>
      <JsonLd data={schema} />
      <Lands />
    </>
  );
}
