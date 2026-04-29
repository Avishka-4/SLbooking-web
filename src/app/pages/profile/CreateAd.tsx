'use client'

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { ArrowLeft, Upload, Image as ImageIcon, Video, X, Check, AlertCircle, FileImage, Play, Info } from 'lucide-react';
import { toast } from 'sonner';

type MediaType = 'poster' | 'video' | null;

export default function CreateAd() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [adName, setAdName] = useState('');
  const [description, setDescription] = useState('');
  const [mediaType, setMediaType] = useState<MediaType>(null);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string>('');
  const [approvalStatus, setApprovalStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleMediaTypeSelect = (type: MediaType) => {
    setMediaType(type);
    setMediaFile(null);
    setMediaPreview('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation
    if (mediaType === 'poster') {
      const validFormats = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!validFormats.includes(file.type)) {
        toast.error('Invalid format. Please upload JPG or PNG only.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File too large. Maximum size is 5MB.');
        return;
      }
    } else if (mediaType === 'video') {
      const validFormats = ['video/mp4', 'video/mov', 'video/avi'];
      if (!validFormats.includes(file.type)) {
        toast.error('Invalid format. Please upload MP4, MOV, or AVI only.');
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        toast.error('File too large. Maximum size is 50MB.');
        return;
      }
    }

    setMediaFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setMediaPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!adName || !description || !mediaFile) {
      toast.error('Please fill all required fields');
      return;
    }

    // Proceed to payment
    toast.success('Redirecting to payment...');
    setTimeout(() => {
      router.push('/ad-payment');
    }, 1000);
  };

  const removeMedia = () => {
    setMediaFile(null);
    setMediaPreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-primary/5 to-accent/5">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/profile/manage-ads')}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-4 group"
          >
            <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
            Back to Manage Ads
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Create New Ad
              </h1>
              <p className="text-muted-foreground mt-2">Showcase your brand to thousands of users</p>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mb-10">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            {[
              { num: 1, label: 'Ad Details' },
              { num: 2, label: 'Upload Media' },
              { num: 3, label: 'Review & Submit' },
            ].map((s, idx) => (
              <div key={s.num} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all ${
                      step >= s.num
                        ? 'bg-gradient-to-r from-primary to-accent text-white shadow-lg scale-110'
                        : 'bg-white border-2 border-gray-300 text-gray-400'
                    }`}
                  >
                    {step > s.num ? <Check className="h-6 w-6" /> : s.num}
                  </div>
                  <span className={`text-sm mt-2 font-medium ${step >= s.num ? 'text-primary' : 'text-gray-400'}`}>
                    {s.label}
                  </span>
                </div>
                {idx < 2 && (
                  <div className={`h-1 flex-1 mx-2 rounded-full transition-all ${step > s.num ? 'bg-gradient-to-r from-primary to-accent' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form Content */}
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
          {/* Step 1: Ad Details */}
          {step === 1 && (
            <div className="p-8 md:p-12">
              <div className="space-y-6">
                <div>
                  <label className="block text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm">1</span>
                    Ad Name / Header *
                  </label>
                  <input
                    type="text"
                    value={adName}
                    onChange={(e) => setAdName(e.target.value)}
                    placeholder="e.g., Summer Sale 2026 - Up to 50% Off!"
                    className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-lg"
                    maxLength={60}
                  />
                  <p className="text-sm text-muted-foreground mt-2">{adName.length}/60 characters</p>
                </div>

                <div>
                  <label className="block text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm">2</span>
                    Ad Description *
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your ad campaign, target audience, special offers, etc..."
                    rows={6}
                    className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none text-lg"
                    maxLength={300}
                  />
                  <p className="text-sm text-muted-foreground mt-2">{description.length}/300 characters</p>
                </div>

                <button
                  onClick={() => setStep(2)}
                  disabled={!adName || !description}
                  className="w-full py-4 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-bold text-lg hover:shadow-xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  Continue to Media Upload
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Upload Media */}
          {step === 2 && (
            <div className="p-8 md:p-12">
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-4">Choose Media Type</h2>
                  <p className="text-muted-foreground mb-6">Select poster or video for your ad (one type only)</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    {/* Poster Option */}
                    <button
                      onClick={() => handleMediaTypeSelect('poster')}
                      className={`p-6 rounded-2xl border-2 transition-all ${
                        mediaType === 'poster'
                          ? 'border-primary bg-primary/5 shadow-lg scale-105'
                          : 'border-gray-200 hover:border-primary/50 hover:shadow-md'
                      }`}
                    >
                      <FileImage className={`h-12 w-12 mx-auto mb-3 ${mediaType === 'poster' ? 'text-primary' : 'text-gray-400'}`} />
                      <h3 className="font-bold text-lg mb-2">Poster / Image</h3>
                      <p className="text-sm text-muted-foreground mb-3">Upload a static image ad</p>
                      <div className="text-xs text-left space-y-1 bg-gray-50 p-3 rounded-lg">
                        <p className="font-semibold text-foreground">Guidelines:</p>
                        <p>• Format: JPG, PNG</p>
                        <p>• Max size: 5 MB</p>
                        <p>• Recommended: 1920x1080px</p>
                        <p>• Aspect ratio: 16:9</p>
                      </div>
                    </button>

                    {/* Video Option */}
                    <button
                      onClick={() => handleMediaTypeSelect('video')}
                      className={`p-6 rounded-2xl border-2 transition-all ${
                        mediaType === 'video'
                          ? 'border-accent bg-accent/5 shadow-lg scale-105'
                          : 'border-gray-200 hover:border-accent/50 hover:shadow-md'
                      }`}
                    >
                      <Play className={`h-12 w-12 mx-auto mb-3 ${mediaType === 'video' ? 'text-accent' : 'text-gray-400'}`} />
                      <h3 className="font-bold text-lg mb-2">Video Ad</h3>
                      <p className="text-sm text-muted-foreground mb-3">Upload a video advertisement</p>
                      <div className="text-xs text-left space-y-1 bg-gray-50 p-3 rounded-lg">
                        <p className="font-semibold text-foreground">Guidelines:</p>
                        <p>• Format: MP4, MOV, AVI</p>
                        <p>• Max size: 50 MB</p>
                        <p>• Max duration: 30 seconds</p>
                        <p>• Recommended: 1920x1080px</p>
                      </div>
                    </button>
                  </div>

                  {/* File Upload Area */}
                  {mediaType && (
                    <div>
                      {!mediaFile ? (
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="border-2 border-dashed border-primary/50 rounded-2xl p-12 text-center cursor-pointer hover:bg-primary/5 transition-all hover:border-primary"
                        >
                          <Upload className="h-16 w-16 text-primary mx-auto mb-4" />
                          <h3 className="text-xl font-bold text-foreground mb-2">
                            Click to upload your {mediaType}
                          </h3>
                          <p className="text-muted-foreground">
                            {mediaType === 'poster' ? 'JPG or PNG • Max 5MB' : 'MP4, MOV, or AVI • Max 50MB'}
                          </p>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept={mediaType === 'poster' ? 'image/jpeg,image/jpg,image/png' : 'video/mp4,video/mov,video/avi'}
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                        </div>
                      ) : (
                        <div className="relative rounded-2xl overflow-hidden border-2 border-green-500">
                          {mediaType === 'poster' ? (
                            <img src={mediaPreview} alt="Preview" className="w-full h-64 object-cover" />
                          ) : (
                            <video src={mediaPreview} controls className="w-full h-64 object-cover bg-black" />
                          )}
                          <button
                            onClick={removeMedia}
                            className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
                          >
                            <X className="h-5 w-5" />
                          </button>
                          <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg">
                            <p className="text-sm font-semibold text-green-600 flex items-center gap-2">
                              <Check className="h-4 w-4" />
                              {mediaFile.name}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 py-4 border-2 border-gray-300 text-foreground rounded-xl font-bold text-lg hover:bg-gray-50 transition-all"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    disabled={!mediaFile}
                    className="flex-1 py-4 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-bold text-lg hover:shadow-xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    Review Ad
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Review & Submit */}
          {step === 3 && (
            <div className="p-8 md:p-12">
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-foreground mb-6">Review Your Ad</h2>

                {/* Ad Preview */}
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Info className="h-5 w-5 text-primary" />
                    Ad Preview
                  </h3>
                  
                  <div className="bg-white rounded-xl p-6 shadow-md">
                    <h4 className="text-2xl font-bold text-foreground mb-3">{adName}</h4>
                    <p className="text-muted-foreground mb-4">{description}</p>
                    
                    {mediaPreview && (
                      <div className="rounded-xl overflow-hidden">
                        {mediaType === 'poster' ? (
                          <img src={mediaPreview} alt="Ad preview" className="w-full h-64 object-cover" />
                        ) : (
                          <video src={mediaPreview} controls className="w-full h-64 object-cover bg-black" />
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Approval Status Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-6 w-6 text-blue-600 flex-shrink-0 mt-1" />
                    <div>
                      <h4 className="font-bold text-blue-900 mb-2">Admin Approval Required</h4>
                      <p className="text-sm text-blue-800">
                        After payment, your ad will be reviewed by our admin team. You'll receive a notification once it's approved.
                        Typical review time: 24-48 hours.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Edit Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-sm text-muted-foreground mb-1">Ad Name</p>
                    <p className="font-semibold text-foreground">{adName}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-sm text-muted-foreground mb-1">Media Type</p>
                    <p className="font-semibold text-foreground capitalize">{mediaType}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(2)}
                    className="flex-1 py-4 border-2 border-gray-300 text-foreground rounded-xl font-bold text-lg hover:bg-gray-50 transition-all"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="flex-1 py-4 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-bold text-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                  >
                    Proceed to Payment
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
