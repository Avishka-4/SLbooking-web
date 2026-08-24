'use client'

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import NextImage from 'next/image';
import { ArrowLeft, Image as ImageIcon, Video, Clock, DollarSign, CheckCircle, ArrowRight, Building2 } from 'lucide-react';
import {
  isListingPricingCategory,
  LISTING_CATEGORY_LABELS,
  LISTING_PRICING,
  SPONSORED_AD_PRICING,
  type ListingPricingCategory,
} from '../lib/paymentDetails';
import logoImage from '../../assets/e33f22c8f57ac029d2b21b7b913303c58a34d5a4.png';

export default function AdPricing() {
  const router = useRouter();
  const [adType, setAdType] = useState<'image' | 'video'>('image');
  const [pricingPurpose, setPricingPurpose] = useState<'listing' | 'sponsored_ad'>('sponsored_ad');
  const [listingCategory, setListingCategory] = useState<ListingPricingCategory | null>(null);
  const [duration, setDuration] = useState<number>(7);
  const [totalPrice, setTotalPrice] = useState<number>(0);

  const pricingOptions = pricingPurpose === 'listing' && listingCategory
    ? LISTING_PRICING[listingCategory]
    : SPONSORED_AD_PRICING[adType];
  const itemLabel = pricingPurpose === 'listing' && listingCategory
    ? LISTING_CATEGORY_LABELS[listingCategory]
    : `${adType === 'image' ? 'Image' : 'Video'} Advertisement`;
  const selectedDurationLabel = pricingOptions.find((plan) => plan.durationDays === duration)?.durationLabel ?? `${duration} days`;

  useEffect(() => {
    // Read either key — CreateAd writes both 'adType' and 'adFileType' for compatibility
    const storedPurpose = sessionStorage.getItem('pricingPurpose');
    const storedCategory = sessionStorage.getItem('listingCategory');
    const storedType = (sessionStorage.getItem('adType') ?? sessionStorage.getItem('adFileType')) as 'image' | 'video' | null;
    if (storedPurpose === 'listing' && isListingPricingCategory(storedCategory)) {
      setPricingPurpose('listing');
      setListingCategory(storedCategory);
      setDuration(LISTING_PRICING[storedCategory][0].durationDays);
      return;
    }
    if (storedType === 'image' || storedType === 'video') {
      setAdType(storedType);
      setDuration(SPONSORED_AD_PRICING[storedType][0].durationDays);
    }
  }, []);

  useEffect(() => {
    // Calculate total price based on ad type and duration
    const selectedPlan = pricingOptions.find((plan) => plan.durationDays === duration) ?? pricingOptions[0];
    if (selectedPlan.durationDays !== duration) setDuration(selectedPlan.durationDays);
    setTotalPrice(selectedPlan.priceLkr);
  }, [duration, pricingOptions]);

  const handlePayHere = () => {
    // Store pricing info in session storage
    sessionStorage.setItem('adDuration', duration.toString());
    sessionStorage.setItem('adDurationLabel', pricingOptions.find((plan) => plan.durationDays === duration)?.durationLabel ?? `${duration} days`);
    sessionStorage.setItem('adTotalPrice', totalPrice.toString());
    sessionStorage.setItem('paymentItemLabel', itemLabel);
    sessionStorage.setItem('pricingPurpose', pricingPurpose);
    sessionStorage.setItem('adType', pricingPurpose === 'sponsored_ad' ? adType : 'listing');
    sessionStorage.removeItem('package_id');
    router.push('/ad-payment');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="text-sm">Back</span>
        </button>

        {/* Header */}
        <div className="text-center mb-10">
          <NextImage src={logoImage} alt="SLbooking" height={64} width={256} className="mx-auto mb-4 object-contain" priority />
          <h1 className="text-gray-900 mb-3" style={{ fontWeight: 800, fontSize: '2rem' }}>
            Choose Your {pricingPurpose === 'listing' ? 'Listing' : 'Ad'} Package
          </h1>
          <p className="text-gray-600 text-lg">Select duration and review your pricing</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left: Pricing Options */}
          <div className="space-y-6">
            {/* Ad Type Display */}
            <div className="bg-white rounded-2xl p-6 border-2 border-emerald-200 shadow-sm">
              <h3 className="text-gray-900 mb-4" style={{ fontWeight: 700 }}>
                {pricingPurpose === 'listing' ? 'Listing Type' : 'Ad Type'}
              </h3>
              <div className="flex items-center gap-4 p-4 rounded-xl" style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}>
                {pricingPurpose === 'listing' ? (
                  <>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                      <Building2 className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-gray-900 font-semibold">{itemLabel}</p>
                      <p className="text-gray-500 text-sm">Category-based listing visibility</p>
                    </div>
                  </>
                ) : adType === 'image' ? (
                  <>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                      <ImageIcon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-gray-900 font-semibold">Image Ad</p>
                      <p className="text-gray-500 text-sm">Standard poster advertisement</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                      <Video className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-gray-900 font-semibold">Video Ad</p>
                      <p className="text-gray-500 text-sm">Premium video advertisement</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Duration Selection */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-gray-900 mb-4" style={{ fontWeight: 700 }}>Select Duration</h3>
              <div className="grid grid-cols-2 gap-3">
                {pricingOptions.map((option) => {
                  const isSelected = duration === option.durationDays;
                  
                  return (
                    <button
                      key={option.durationDays}
                      onClick={() => setDuration(option.durationDays)}
                      className="relative p-4 rounded-xl border-2 transition-all text-left hover:shadow-md"
                      style={{
                        borderColor: isSelected ? '#10b981' : '#e5e7eb',
                        background: isSelected ? 'linear-gradient(135deg, #ecfdf5, #d1fae5)' : '#fff',
                      }}
                    >
                      {option.popular && (
                        <span className="absolute -top-2 right-2 px-2 py-0.5 bg-emerald-500 text-white text-xs rounded-full" style={{ fontWeight: 600 }}>
                          Popular
                        </span>
                      )}
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="h-4 w-4 text-emerald-600" />
                        <span className="text-gray-900 font-semibold">{option.durationLabel}</span>
                      </div>
                      <p className="text-emerald-600 text-sm" style={{ fontWeight: 700 }}>
                        Rs {option.priceLkr.toLocaleString()}
                      </p>
                      {isSelected && (
                        <CheckCircle className="absolute top-3 right-3 h-5 w-5 text-emerald-600" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Features */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-gray-900 mb-4" style={{ fontWeight: 700 }}>What's Included</h3>
              <ul className="space-y-3">
                {[
                  pricingPurpose === 'listing'
                    ? 'Your listing remains visible for the selected period'
                    : 'Sponsored placement for the selected period',
                  'Visibility across relevant SLbooking pages',
                  'Admin review after receipt submission',
                  'Payment-status notifications',
                ].map((feature, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700 text-sm">
                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Summary & Payment */}
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-white rounded-2xl p-6 border-2 border-emerald-200 shadow-lg sticky top-24">
              <h3 className="text-gray-900 mb-5" style={{ fontWeight: 700, fontSize: '1.25rem' }}>
                Order Summary
              </h3>

              <div className="space-y-4 mb-6">
                <div className="flex items-start justify-between py-3 border-b border-gray-100">
                  <div>
                    <p className="text-gray-900 font-semibold">Package</p>
                    <p className="text-gray-500 text-sm">{itemLabel}</p>
                  </div>
                  <span className="text-emerald-600 font-semibold">
                    {pricingPurpose === 'listing' ? 'Listing' : 'Sponsored Ad'}
                  </span>
                </div>

                <div className="flex items-start justify-between py-3 border-b border-gray-100">
                  <div>
                    <p className="text-gray-900 font-semibold">Duration</p>
                    <p className="text-gray-500 text-sm">Visibility period</p>
                  </div>
                  <span className="text-gray-700 font-semibold">{selectedDurationLabel}</span>
                </div>

                <div className="flex items-start justify-between py-3">
                  <div>
                    <p className="text-gray-900 font-semibold">Base Price</p>
                    <p className="text-gray-500 text-sm">Standard rate</p>
                  </div>
                  <span className="text-gray-700 font-semibold">Rs {totalPrice.toLocaleString()}</span>
                </div>
              </div>

              {/* Total */}
              <div className="p-4 rounded-xl mb-6" style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-700">Total Amount</span>
                  <span className="text-gray-900" style={{ fontWeight: 800, fontSize: '1.75rem' }}>
                    Rs {totalPrice.toLocaleString()}
                  </span>
                </div>
                <p className="text-emerald-700 text-xs">
                  {itemLabel} for <strong>{selectedDurationLabel}</strong>
                </p>
              </div>

              {/* Pay Button */}
              <button
                onClick={handlePayHere}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-white shadow-lg hover:shadow-xl transition-all"
                style={{ background: 'linear-gradient(135deg, #10b981, #059669)', fontWeight: 700 }}
              >
                <DollarSign className="h-5 w-5" />
                Proceed to Payment
                <ArrowRight className="h-5 w-5" />
              </button>

              <p className="text-xs text-gray-400 text-center mt-3">
                Secure payment processing • Money-back guarantee
              </p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
