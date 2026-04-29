'use client'

import { PlusCircle, Upload, AlertTriangle, X, Image as ImageIcon, Video, Save, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface UploadAdModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function UploadAdModal({ isOpen, onClose }: UploadAdModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [fileType, setFileType] = useState<'image' | 'video' | null>(null);
  const router = useRouter();

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const type = file.type.startsWith('image/') ? 'image' : 'video';
      setFileType(type);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    alert('Ad saved as draft!');
    onClose();
  };

  const handleSaveAndProceed = () => {
    if (!selectedFile || !fileType) {
      alert('Please upload an image or video first!');
      return;
    }
    // Store file type in session storage for pricing page
    sessionStorage.setItem('adFileType', fileType);
    router.push('/ad-pricing');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(8px)' }}>
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-emerald-100 px-8 py-6 rounded-t-3xl z-10">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
              <Upload className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-gray-900" style={{ fontWeight: 800, fontSize: '1.5rem' }}>Welcome to Ad Center</h2>
              <p className="text-emerald-600 text-sm" style={{ fontWeight: 500 }}>Post any ad and reach thousands</p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {/* Caution Message */}
          <div className="flex items-start gap-3 p-5 rounded-2xl border-2 border-amber-200" style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)' }}>
            <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-amber-900 mb-1" style={{ fontWeight: 700 }}>Important Guidelines</h3>
              <p className="text-amber-800 text-sm leading-relaxed">
                <strong>No harmful, hateful, or inappropriate content allowed.</strong> Ads violating our community guidelines will be removed immediately and may result in account suspension.
              </p>
            </div>
          </div>

          {/* Upload Area */}
          <div>
            <label className="block text-gray-900 mb-3" style={{ fontWeight: 700, fontSize: '1.125rem' }}>
              Upload Your Ad
            </label>
            <p className="text-gray-600 text-sm mb-4">Choose an image or video to showcase your listing</p>
            
            <div className="border-3 border-dashed rounded-2xl p-8 text-center transition-all" style={{ borderColor: preview ? '#10b981' : '#d1d5db', background: preview ? '#ecfdf5' : '#f9fafb' }}>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="hidden"
                id="ad-file-upload"
              />
              
              {preview ? (
                <div className="space-y-4">
                  {fileType === 'image' ? (
                    <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-xl shadow-lg" />
                  ) : (
                    <video src={preview} controls className="max-h-64 mx-auto rounded-xl shadow-lg" />
                  )}
                  <div className="flex items-center justify-center gap-2 text-emerald-600">
                    {fileType === 'image' ? <ImageIcon className="h-5 w-5" /> : <Video className="h-5 w-5" />}
                    <span className="text-sm font-semibold">
                      {fileType === 'image' ? 'Image' : 'Video'} uploaded successfully!
                    </span>
                  </div>
                  <label htmlFor="ad-file-upload" className="inline-block px-6 py-2.5 bg-white border-2 border-emerald-200 text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer text-sm" style={{ fontWeight: 600 }}>
                    Change File
                  </label>
                </div>
              ) : (
                <label htmlFor="ad-file-upload" className="cursor-pointer block">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)' }}>
                    <Upload className="h-10 w-10 text-emerald-600" />
                  </div>
                  <h4 className="text-gray-900 mb-2" style={{ fontWeight: 600 }}>Click to upload image or video</h4>
                  <p className="text-gray-500 text-sm mb-3">Drag and drop or browse your files</p>
                  <div className="flex items-center justify-center gap-6 text-xs text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <ImageIcon className="h-4 w-4" />
                      <span>Images: PNG, JPG (Max 10MB)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Video className="h-4 w-4" />
                      <span>Videos: MP4, MOV (Max 50MB)</span>
                    </div>
                  </div>
                </label>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={handleSave}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border-2 transition-all text-gray-700 hover:bg-gray-50"
              style={{ borderColor: '#e5e7eb', fontWeight: 600 }}
            >
              <Save className="h-5 w-5" />
              Save Draft
            </button>
            <button
              onClick={handleSaveAndProceed}
              disabled={!selectedFile}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-2xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: selectedFile ? 'linear-gradient(135deg, #10b981, #059669)' : '#d1d5db',
                color: '#fff',
                fontWeight: 700
              }}
            >
              Save & Proceed
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PostAdSection() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div className="bg-white rounded-2xl p-5 border border-border shadow-sm">
        <button
          onClick={() => setShowModal(true)}
          className="w-full group relative overflow-hidden rounded-2xl p-6 text-center transition-all duration-300 hover:scale-[1.02] shadow-lg hover:shadow-xl"
          style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Upload className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-white mb-1" style={{ fontWeight: 700, fontSize: '1.125rem' }}>Post an Ad</h3>
            <p className="text-white/90 text-xs">Share your listing with thousands</p>
            <div className="flex items-center justify-center gap-2 mt-4 text-white/80 text-xs">
              <PlusCircle className="h-4 w-4" />
              <span>Click to get started</span>
            </div>
          </div>
        </button>
      </div>

      <UploadAdModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </>
  );
}
