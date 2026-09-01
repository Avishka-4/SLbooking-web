export type ListingPricingCategory = 'rental' | 'repair' | 'lifestyle' | 'business' | 'land';
export type SponsoredAdType = 'image' | 'video';

export interface PricingPlan {
  durationDays: number;
  durationLabel: string;
  priceLkr: number;
  popular?: boolean;
}

export const LISTING_CATEGORY_LABELS: Record<ListingPricingCategory, string> = {
  rental: 'Rental Listing',
  repair: 'Repair Service Listing',
  lifestyle: 'Lifestyle Service Listing',
  business: 'Business Listing',
  land: 'Land Listing',
};

export const LISTING_PRICING: Record<ListingPricingCategory, PricingPlan[]> = {
  rental: [
    { durationDays: 30, durationLabel: '1 Month', priceLkr: 400 },
    { durationDays: 60, durationLabel: '2 Months', priceLkr: 600 },
    { durationDays: 180, durationLabel: '6 Months', priceLkr: 1000, popular: true },
    { durationDays: 365, durationLabel: '12 Months', priceLkr: 1500 },
  ],
  repair: [
    { durationDays: 30, durationLabel: '1 Month', priceLkr: 400 },
    { durationDays: 60, durationLabel: '2 Months', priceLkr: 600 },
    { durationDays: 180, durationLabel: '6 Months', priceLkr: 1000, popular: true },
    { durationDays: 365, durationLabel: '12 Months', priceLkr: 1500 },
  ],
  lifestyle: [
    { durationDays: 30, durationLabel: '1 Month', priceLkr: 400 },
    { durationDays: 60, durationLabel: '2 Months', priceLkr: 600 },
    { durationDays: 180, durationLabel: '6 Months', priceLkr: 1000, popular: true },
    { durationDays: 365, durationLabel: '12 Months', priceLkr: 1500 },
  ],
  business: [
    { durationDays: 180, durationLabel: '6 Months', priceLkr: 1500 },
    { durationDays: 365, durationLabel: '12 Months', priceLkr: 3000, popular: true },
  ],
  land: [
    { durationDays: 30, durationLabel: '1 Month', priceLkr: 1000 },
    { durationDays: 60, durationLabel: '2 Months', priceLkr: 1500 },
    { durationDays: 90, durationLabel: '3 Months', priceLkr: 2000, popular: true },
    { durationDays: 180, durationLabel: '6 Months', priceLkr: 3000 },
  ],
};

export const SPONSORED_AD_PRICING: Record<SponsoredAdType, PricingPlan[]> = {
  image: [
    { durationDays: 7, durationLabel: '7 Days', priceLkr: 500 },
    { durationDays: 14, durationLabel: '14 Days', priceLkr: 1000, popular: true },
  ],
  video: [
    { durationDays: 7, durationLabel: '7 Days', priceLkr: 1000 },
    { durationDays: 14, durationLabel: '14 Days', priceLkr: 1500, popular: true },
  ],
};

export const BANK_TRANSFER_DETAILS = [
  { label: 'Account Number', value: '1030 5531 1300' },
  { label: 'Bank Name and Code', value: 'Sampath Bank PLC - 7278' },
  { label: 'Branch Name and Code', value: 'Wennappuwa - 030' },
] as const;

export function isListingPricingCategory(value: string | null | undefined): value is ListingPricingCategory {
  return value === 'rental' || value === 'repair' || value === 'lifestyle' || value === 'business' || value === 'land';
}

export function findListingPlan(
  category: string | null | undefined,
  durationDays: number,
): PricingPlan | undefined {
  return isListingPricingCategory(category)
    ? LISTING_PRICING[category].find((plan) => plan.durationDays === durationDays)
    : undefined;
}

export function findSponsoredAdPlan(
  adType: string | null | undefined,
  durationDays: number,
): PricingPlan | undefined {
  const normalizedType: SponsoredAdType = adType === 'video' ? 'video' : 'image';
  return SPONSORED_AD_PRICING[normalizedType].find((plan) => plan.durationDays === durationDays);
}
