import { JsonLd } from '@/app/components/JsonLd';
import { createCollectionSchema, createPageMetadata } from '@/app/lib/seo';
import LifestyleServices from '@/app/pages/services/LifestyleServices';

const description =
  'Find lifestyle services and clothing rentals across Sri Lanka, including coats, sarees, wedding dresses, hair salons, massage centres, spas, and wellness.';

export const metadata = createPageMetadata({
  title: 'Lifestyle Services & Clothing Rentals in Sri Lanka',
  description,
  path: '/services/lifestyle',
  keywords: ['lifestyle services Sri Lanka', 'saree rental Sri Lanka', 'wedding dress rental Sri Lanka', 'salons and spas Sri Lanka'],
});

const schema = createCollectionSchema({
  name: 'Lifestyle Services and Clothing Rentals in Sri Lanka',
  description,
  path: '/services/lifestyle',
  parentName: 'Services',
  parentPath: '/services',
  about: ['Coat rentals', 'Saree rentals', 'Wedding dress rentals', 'Hair salons', 'Massage and spa services'],
});

export default function Page() {
  return (
    <>
      <JsonLd data={schema} />
      <LifestyleServices />
    </>
  );
}
