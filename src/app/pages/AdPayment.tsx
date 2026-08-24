'use client'

import { ArrowLeft, Upload, CheckCircle, AlertCircle, Building2, CreditCard, FileText, Clock, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { api } from '../lib/apiClient';
import { BANK_TRANSFER_DETAILS } from '../lib/paymentDetails';
import logoImage from '../../assets/e33f22c8f57ac029d2b21b7b913303c58a34d5a4.png';

export default function AdPayment() {
  const router = useRouter();
  const [adType, setAdType]       = useState<string>('');
  const [duration, setDuration]   = useState<number>(0);
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [durationLabel, setDurationLabel] = useState<string>('');
  const [paymentItemLabel, setPaymentItemLabel] = useState<string>('');
  const [adName, setAdName]       = useState<string>('');
  const [adMediaUrl, setAdMediaUrl] = useState<string>('');
  const [adLink, setAdLink]       = useState<string>('');
  const [listingId, setListingId] = useState<string | null>(null);
  const [packageId, setPackageId] = useState<string | null>(null);
  const [adId, setAdId]           = useState<string | null>(null);
  const [receiptFile, setReceiptFile]   = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded]   = useState(false);
  const [error, setError]         = useState<string | null>(null);

  useEffect(() => {
    setAdType(sessionStorage.getItem('adType') || 'image');
    setDuration(parseInt(sessionStorage.getItem('adDuration') || '7'));
    setTotalPrice(parseInt(sessionStorage.getItem('adTotalPrice') || '0'));
    setDurationLabel(sessionStorage.getItem('adDurationLabel') || '');
    setPaymentItemLabel(sessionStorage.getItem('paymentItemLabel') || '');
    setAdName(sessionStorage.getItem('adName') || '');
    setAdMediaUrl(sessionStorage.getItem('adMediaUrl') || '');
    setAdLink(sessionStorage.getItem('adLink') || '');
    setListingId(sessionStorage.getItem('listing_id'));
    setPackageId(sessionStorage.getItem('package_id'));
    setAdId(sessionStorage.getItem('adId'));
  }, []);

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }
    setError(null);
    setReceiptFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setReceiptPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmitPayment = async () => {
    if (!receiptFile) {
      setError('Please upload your payment receipt first.');
      return;
    }
    setError(null);
    setUploading(true);

    try {
      // 1. Upload receipt to server (has local filesystem fallback — always works)
      const form = new FormData();
      form.append('receipt', receiptFile);

      const uploadRes = await fetch('/api/upload/receipt', {
        method: 'POST',
        body: form,
        credentials: 'include',
      });

      if (!uploadRes.ok) {
        const errJson = await uploadRes.json().catch(() => ({}));
        const msg = (errJson as any)?.error?.message ?? 'Receipt upload failed. Please try again.';
        throw new Error(msg);
      }

      const uploadData = await uploadRes.json() as { url?: string };
      const slipUrl = uploadData.url ?? '';
      if (!slipUrl) throw new Error('Receipt upload did not return a URL. Please try again.');

      // 2. Create the payment record — admin notified with receipt
      const paymentRes = await api.post<{ payment_ref?: string }>('/api/payments', {
        listing_id:     listingId  ?? undefined,
        package_id:     packageId  ?? undefined,
        amount_lkr:     totalPrice > 0 ? totalPrice : 1,
        payment_method: 'bank_transfer',
        slip_url:       slipUrl,
        ad_name:        adName     || undefined,
        ad_media_url:   adMediaUrl || undefined,
        ad_type:        adType     || undefined,
        ad_duration:    duration   || undefined,
        ad_link:        adLink     || undefined,
      });

      // 3. Ensure a sponsored_ad record exists — create it here if CreateAd didn't (fallback)
      let activeAdId = adId;
      if (!activeAdId && adName) {
        try {
          const adRes = await fetch('/api/ads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              headline:        adName,
              image_url:       adMediaUrl || undefined,
              link:            adLink     || undefined,
              advertiser_name: adName,
            }),
          });
          if (adRes.ok) {
            const j = await adRes.json() as { id?: string };
            activeAdId = j.id ?? null;
          }
        } catch { /* non-fatal */ }
      }

      // 4. Attach receipt + payment details to the sponsored_ad record
      if (activeAdId) {
        try {
          await fetch('/api/ads', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              id:            activeAdId,
              slip_url:      slipUrl,
              payment_ref:   paymentRes?.payment_ref ?? undefined,
              amount_lkr:    totalPrice > 0 ? totalPrice : 1,
              duration_days: duration   > 0 ? duration  : undefined,
            }),
          });
        } catch { /* non-fatal */ }
      }

      setUploaded(true);
      setTimeout(() => router.push('/profile/payments'), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed. Please try again.');
    } finally {
      setUploading(false);
    }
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
          <Image src={logoImage} alt="SLbooking" height={80} width={320} className="mx-auto mb-4 drop-shadow-md object-contain" priority />
          <h1 className="text-gray-900 mb-3" style={{ fontWeight: 800, fontSize: '2rem' }}>
            Complete Your Payment
          </h1>
          <p className="text-gray-600 text-lg">Transfer funds and upload your receipt</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left: Payment Instructions */}
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-white rounded-2xl p-6 border-2 border-emerald-200 shadow-sm">
              <h3 className="text-gray-900 mb-4" style={{ fontWeight: 700 }}>Order Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Package:</span>
                  <span className="text-gray-900 font-semibold">{paymentItemLabel || adType}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Duration:</span>
                  <span className="text-gray-900 font-semibold">{durationLabel || `${duration} days`}</span>
                </div>
                <div className="h-px bg-gray-200 my-3" />
                <div className="flex justify-between">
                  <span className="text-gray-900 font-semibold">Total Amount:</span>
                  <span className="text-emerald-600" style={{ fontWeight: 800, fontSize: '1.5rem' }}>
                    Rs {totalPrice.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Bank Account Details */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                  <Building2 className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-gray-900" style={{ fontWeight: 700 }}>Bank Transfer Details</h3>
              </div>

              <div className="space-y-4">
                {BANK_TRANSFER_DETAILS.map(({ label, value }) => (
                  <div key={label} className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                    <p className="text-xs text-gray-500 mb-1">{label}</p>
                    <p className="text-gray-900 font-semibold tracking-wide">{value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 p-4 rounded-xl" style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)' }}>
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-900">
                    <p className="font-semibold mb-1">Important Instructions:</p>
                    <ul className="space-y-1 text-xs">
                      <li>• Transfer <strong>Rs {totalPrice.toLocaleString()}</strong> to the account above</li>
                      <li>• Use your email as payment reference</li>
                      <li>• Keep your receipt for verification</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Receipt Upload */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-gray-900" style={{ fontWeight: 700 }}>Upload Payment Receipt</h3>
              </div>

              <p className="text-gray-600 text-sm mb-6">
                After making the bank transfer, upload a clear photo or screenshot of your payment receipt.
              </p>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              {/* Upload Area */}
              <div className="mb-6">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleReceiptUpload}
                  className="hidden"
                  id="receipt-upload"
                  disabled={uploaded || uploading}
                />

                {receiptPreview ? (
                  <div className="space-y-4">
                    <div className="relative rounded-xl overflow-hidden border-2 border-emerald-200 shadow-md">
                      <img src={receiptPreview} alt="Receipt" className="w-full h-auto" />
                      {uploaded && (
                        <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(16, 185, 129, 0.9)' }}>
                          <div className="text-center text-white">
                            <CheckCircle className="h-16 w-16 mx-auto mb-2" />
                            <p className="font-bold text-lg">Receipt Uploaded!</p>
                          </div>
                        </div>
                      )}
                    </div>
                    {!uploaded && !uploading && (
                      <label
                        htmlFor="receipt-upload"
                        className="block text-center py-2 px-4 bg-white border-2 border-emerald-200 text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer text-sm font-semibold"
                      >
                        Change Receipt
                      </label>
                    )}
                  </div>
                ) : (
                  <label
                    htmlFor="receipt-upload"
                    className="block border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-emerald-400 transition-all cursor-pointer"
                    style={{ background: 'linear-gradient(135deg, #f9fafb, #f3f4f6)' }}
                  >
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)' }}>
                      <Upload className="h-8 w-8 text-emerald-600" />
                    </div>
                    <p className="text-gray-900 font-semibold mb-2">Click to upload receipt</p>
                    <p className="text-gray-500 text-sm mb-2">or drag and drop</p>
                    <p className="text-xs text-gray-400">PNG, JPG, PDF (Max 5MB)</p>
                  </label>
                )}
              </div>

              {/* Submit Button */}
              {receiptFile && !uploaded && (
                <button
                  onClick={handleSubmitPayment}
                  disabled={uploading}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-white shadow-lg hover:shadow-xl transition-all disabled:opacity-60"
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)', fontWeight: 700 }}
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Uploading Receipt...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-5 w-5" />
                      Submit Payment for Verification
                    </>
                  )}
                </button>
              )}

              {uploaded && (
                <div className="p-5 rounded-xl" style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}>
                  <div className="flex items-start gap-3 mb-4">
                    <CheckCircle className="h-6 w-6 text-emerald-600 flex-shrink-0" />
                    <div>
                      <p className="text-emerald-900 font-bold mb-1">Successfully Submitted!</p>
                      <p className="text-emerald-800 text-sm">
                        Your payment receipt has been submitted and will be verified by our admin team within <strong>48 hours</strong>. Your listing will be activated once verified.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-white rounded-lg border border-emerald-200">
                    <p className="text-xs text-gray-600 mb-1">Payment Status:</p>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-amber-500" />
                      <span className="text-sm font-semibold text-amber-600">Pending Verification</span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 mt-4 text-center">
                    Redirecting to your payment history...
                  </p>
                </div>
              )}
            </div>

            {/* Support Info */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h4 className="text-gray-900 font-semibold mb-3">Need Help?</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <p className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-emerald-600" />
                  <span>Email: slbooking.lk@gmail.com</span>
                </p>
                <p className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-emerald-600" />
                  <span>Phone: +94 74 233 0023</span>
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  Support available Monday–Friday, 9 AM – 6 PM
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
