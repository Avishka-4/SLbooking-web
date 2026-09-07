import { JsonLd } from '@/app/components/JsonLd';
import { createCollectionSchema, createPageMetadata } from '@/app/lib/seo';
import Repair from '@/app/pages/services/Repair';

const description =
  'Find repair services across Sri Lanka for plumbing, electrical work, ACs, appliances, phones, vehicles, roofing, painting, furniture, and welding.';

export const metadata = createPageMetadata({
  title: 'Repair Services in Sri Lanka',
  description,
  path: '/services/repair',
  keywords: ['repair services Sri Lanka', 'electrician Sri Lanka', 'plumber Sri Lanka', 'AC repair Sri Lanka'],
});

const schema = createCollectionSchema({
  name: 'Repair Services in Sri Lanka',
  description,
  path: '/services/repair',
  parentName: 'Services',
  parentPath: '/services',
  about: ['Plumbing', 'Electrical repairs', 'AC repair', 'Appliance repair', 'Vehicle repair'],
});

export default function Page() {
  return (
    <>
      <JsonLd data={schema} />
      <Repair />
    </>
  );
}
