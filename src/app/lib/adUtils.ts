import { Ad } from '../components/AdCard';

export const mockAds: Ad[] = [
  {
    id: 'ad-1',
    isAd: true,
    headline: 'Sigiriya Rock View Villas',
    description: 'Luxury villas with panoramic views of Sigiriya Rock. Special early-bird rates available now — limited slots!',
    imageUrl: 'https://images.unsplash.com/photo-1588880331179-bc9b93a8cb5e?w=600&h=600&fit=crop&q=80',
    ctaText: 'View Offer',
    advertiserName: 'Sigiriya Heritage Hotels',
    category: 'Hotel',
    link: '/services/rentals',
  },
  {
    id: 'ad-2',
    isAd: true,
    headline: 'Premium Event Venues — Colombo',
    description: 'Host your dream wedding or corporate event at our award-winning venues. Book now for 2025 dates.',
    imageUrl: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&h=600&fit=crop&q=80',
    ctaText: 'Explore Venues',
    advertiserName: 'Colombo Grand Events',
    category: 'Venue',
    link: '/market/businesses',
  },
  {
    id: 'ad-3',
    isAd: true,
    headline: 'Prime Land Plots in Kandy Hills',
    description: 'Residential plots near Kandy Lake with clear deed. Starting from Rs. 2.5M. Flexible payment plans.',
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&h=600&fit=crop&q=80',
    ctaText: 'View Land',
    advertiserName: 'Kandy Hills Real Estate',
    category: 'Land',
    link: '/market/lands',
  },
  {
    id: 'ad-4',
    isAd: true,
    headline: 'Luxury SUV Fleet — Island-Wide',
    description: 'Comfortable, air-conditioned SUVs for hire across Sri Lanka. Free driver available. Airport pickup included.',
    imageUrl: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=600&h=600&fit=crop&q=80',
    ctaText: 'Book a Vehicle',
    advertiserName: 'SL Premier Vehicles',
    category: 'Vehicle',
    link: '/market/vehicles',
  },
  {
    id: 'ad-5',
    isAd: true,
    headline: 'Beachfront Bungalows — Unawatuna',
    description: 'Wake up to ocean waves. Fully-furnished beach bungalows for short & long-term rental in Unawatuna.',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&h=600&fit=crop&q=80',
    ctaText: 'See Rentals',
    advertiserName: 'Unawatuna Coastal Stays',
    category: 'Rental',
    link: '/services/rentals',
  },
];

/**
 * Inserts 1 ad for every 4 real listing items in the results array.
 * Ad positions: after index 3, 8, 13, 18, ...
 */
export function interleaveAds<T>(items: T[], ads: Ad[]): (T | Ad)[] {
  if (!ads.length) return items;

  const result: (T | Ad)[] = [];
  let adIndex = 0;

  for (let i = 0; i < items.length; i++) {
    result.push(items[i]);
    if ((i + 1) % 4 === 0) {
      result.push({ ...ads[adIndex % ads.length], id: `ad-slot-${adIndex}` } as Ad);
      adIndex++;
    }
  }

  return result;
}
