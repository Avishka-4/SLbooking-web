'use client'

import { ArrowLeft, Upload, CheckCircle, AlertCircle, Building2, CreditCard, FileText, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import logoImage from '../../assets/e33f22c8f57ac029d2b21b7b913303c58a34d5a4.png';

export default function AdPayment() {
  const router = useRouter();
  const [adType, setAdType] = useState<string>('');
  const [duration, setDuration] = useState<number>(0);
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string>('');
  const [uploaded, setUploaded] = useState(false);

  useEffect(() => {
    // Get data from session storage
    const storedType = sessionStorage.getItem('adType') || 'image';
    const storedDuration = parseInt(sessionStorage.getItem('adDuration') || '7');
    const storedPrice = parseInt(sessionStorage.getItem('adTotalPrice') || '0');
    
    setAdType(storedType);
    setDuration(storedDuration);
    setTotalPrice(storedPrice);
  }, []);

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      setReceiptFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitPayment = () => {
    if (!receiptFile) {
      alert('Please upload your payment receipt first!');
      return;
    }

    // Simulate sending to admin and updating user's payment area
    setUploaded(true);

    // In a real app, this would:
    // 1. Upload receipt to server
    // 2. Create payment record with status "pending"
    // 3. Send notification to admin
    // 4. Update user's payment history
    
    setTimeout(() => {
      alert('Payment submitted successfully! Redirecting to your profile...');
      router.push('/profile/payments');
    }, 3000);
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
                  <span className="text-gray-600">Ad Type:</span>
                  <span className="text-gray-900 font-semibold capitalize">{adType}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Duration:</span>
                  <span className="text-gray-900 font-semibold">{duration} days</span>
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
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Bank Name</p>
                  <p className="text-gray-900 font-semibold">Commercial Bank of Ceylon</p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Account Name</p>
                  <p className="text-gray-900 font-semibold">SLbooking (Pvt) Ltd</p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Account Number</p>
                  <p className="text-gray-900 font-semibold tracking-wider">1234 5678 9012 3456</p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Branch</p>
                  <p className="text-gray-900 font-semibold">Colombo Main Branch</p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">SWIFT Code</p>
                  <p className="text-gray-900 font-semibold">CCEYLKLX</p>
                </div>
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
                After making the bank transfer, please upload a clear photo or screenshot of your payment receipt.
              </p>

              {/* Upload Area */}
              <div className="mb-6">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleReceiptUpload}
                  className="hidden"
                  id="receipt-upload"
                  disabled={uploaded}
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
                    {!uploaded && (
                      <label
                        htmlFor="receipt-upload"
                        className="block text-center py-2 px-4 bg-white border-2 border-emerald-200 text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer text-sm"
                        style={{ fontWeight: 600 }}
                      >
                        Change Receipt
                      </label>
                    )}
                  </div>
                ) : (
                  <label
                    htmlFor="receipt-upload"
                    className="block border-3 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-emerald-400 transition-all cursor-pointer"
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
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-white shadow-lg hover:shadow-xl transition-all"
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)', fontWeight: 700 }}
                >
                  <CheckCircle className="h-5 w-5" />
                  Submit Payment for Verification
                </button>
              )}

              {uploaded && (
                <div className="p-5 rounded-xl" style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}>
                  <div className="flex items-start gap-3 mb-4">
                    <CheckCircle className="h-6 w-6 text-emerald-600 flex-shrink-0" />
                    <div>
                      <p className="text-emerald-900 font-bold mb-1">Successfully Uploaded!</p>
                      <p className="text-emerald-800 text-sm">
                        Your payment receipt has been submitted and will be manually verified by our admin team within <strong>48 hours</strong>.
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
                    You will receive an email notification once your payment is verified.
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
                  <span>Email: payments@slbooking.lk</span>
                </p>
                <p className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-emerald-600" />
                  <span>Phone: +94 11 234 5678</span>
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  Our support team is available Monday-Friday, 9 AM - 6 PM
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