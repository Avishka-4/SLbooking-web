import Services from '@/app/pages/Services';
import { createPageMetadata } from '@/app/lib/seo';

export const metadata = createPageMetadata({
  title: 'Repair & Lifestyle Services in Sri Lanka',
  description:
    'Explore repair services, clothing rentals, salons, massage centres, spas, and wellness providers across Sri Lanka on SLbooking.',
  path: '/services',
});

export default function Page() {
  return <Services />;
}
