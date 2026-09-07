import Home from '@/app/pages/Home';
import { createPageMetadata } from '@/app/lib/seo';

export const metadata = createPageMetadata({
  title: 'SLbooking Sri Lanka | Repair, Lifestyle, Hotels, Venues & Land',
  description:
    'SLbooking.lk is a Sri Lankan marketplace for repair services, lifestyle services and clothing rentals, hotels, restaurants, banquet halls, and land.',
  path: '/',
  absoluteTitle: true,
  keywords: ['SLbooking', 'SLbooking Sri Lanka', 'SL Booking', 'Sri Lanka marketplace'],
});

export default function Page() {
  return <Home />;
}
