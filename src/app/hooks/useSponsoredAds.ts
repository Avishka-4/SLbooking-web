import { useState, useEffect } from 'react';
import { Ad } from '../components/AdCard';
import { fetchAds } from '../lib/adUtils';

export function useSponsoredAds(): Ad[] {
  const [ads, setAds] = useState<Ad[]>([]);
  useEffect(() => { fetchAds().then(setAds); }, []);
  return ads;
}
