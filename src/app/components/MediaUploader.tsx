import { X, Upload, Image as ImageIcon, Video, AlertCircle, CheckCircle, Loader2, FileVideo } from 'lucide-react';
import { useState, useRef } from 'react';

interface MediaFile {
  id: string;
  file: File;
  url: string;
  type: 'image' | 'video';
  size: number;
  isValid: boolean;
  error?: string;
}

interface MediaUploaderProps {
  onMediaChange?: (files: MediaFile[]) => void;
  maxImages?: number;
  maxVideos?: number;
  existingMedia?: Array<{ url: string; type: 'image' | 'video' }>;
}

export function MediaUploader({ 
  onMediaChange, 
  maxImages = 10, 
  maxVideos = 3,
  existingMedia = []
}: MediaUploaderProps) {
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const IMAGE_MAX_SIZE = 1 * 1024 * 1024; // 1MB
  const VIDEO_MAX_SIZE = 15 * 1024 * 1024; // 15MB

  const validateFile = (file: File): { isValid: boolean; error?: string } => {
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');

    if (!isImage && !isVideo) {
      return { isValid: false, error: 'Invalid file type. Only images and videos allowed.' };
    }

    if (isImage) {
      if (file.size > IMAGE_MAX_SIZE) {
        return { isValid: false, error: `Image too large. Max size: 1MB (${(file.size / 1024 / 1024).toFixed(2)}MB)` };
      }
    }

    if (isVideo) {
      if (!file.type.includes('mp4') && !file.type.includes('quicktime') && !file.type.includes('webm')) {
        return { isValid: false, error: 'Video must be .mp4, .mov, or .webm format' };
      }
      if (file.size > VIDEO_MAX_SIZE) {
        return { isValid: false, error: `Video too large. Max size: 15MB (${(file.size / 1024 / 1024).toFixed(2)}MB)` };
      }
    }

    return { isValid: true };
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    const newMediaFiles: MediaFile[] = [];
    let nextImageCount = existingMedia.filter(media => media.type === 'image').length
      + mediaFiles.filter(media => media.type === 'image' && media.isValid).length;
    let nextVideoCount = existingMedia.filter(media => media.type === 'video').length
      + mediaFiles.filter(media => media.type === 'video' && media.isValid).length;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
      
      let validation = validateFile(file);
      if (validation.isValid && isImage) {
        if (nextImageCount >= maxImages) {
          validation = { isValid: false, error: `Maximum ${maxImages} photos allowed` };
        } else {
          nextImageCount += 1;
        }
      }
      if (validation.isValid && isVideo) {
        if (nextVideoCount >= maxVideos) {
          validation = { isValid: false, error: `Maximum ${maxVideos} videos allowed` };
        } else {
          nextVideoCount += 1;
        }
      }
      
      const mediaFile: MediaFile = {
        id: `${Date.now()}-${i}`,
        file,
        url: URL.createObjectURL(file),
        type: isImage ? 'image' : 'video',
        size: file.size,
        isValid: validation.isValid,
        error: validation.error,
      };

      newMediaFiles.push(mediaFile);
    }

    const updatedFiles = [...mediaFiles, ...newMediaFiles];
    setMediaFiles(updatedFiles);
    onMediaChange?.(updatedFiles);
    setIsProcessing(false);
  };

  const handleImageSelect = () => {
    imageInputRef.current?.click();
  };

  const handleVideoSelect = () => {
    videoInputRef.current?.click();
  };

  const handleRemove = (id: string) => {
    const updatedFiles = mediaFiles.filter(f => f.id !== id);
    setMediaFiles(updatedFiles);
    onMediaChange?.(updatedFiles);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const imageCount = existingMedia.filter(media => media.type === 'image').length
    + mediaFiles.filter(f => f.type === 'image' && f.isValid).length;
  const videoCount = existingMedia.filter(media => media.type === 'video').length
    + mediaFiles.filter(f => f.type === 'video' && f.isValid).length;

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-8 transition-all ${
          isDragging 
            ? 'border-primary bg-primary/5 scale-[1.02]' 
            : 'border-gray-300 hover:border-primary/50'
        }`}
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Upload className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">Upload Photos & Videos</h3>
          <p className="text-gray-600 text-sm mb-4">
            Drag & drop or click to upload
          </p>

          {/* Upload Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
            <button
              type="button"
              onClick={handleImageSelect}
              disabled={imageCount >= maxImages}
              className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <ImageIcon className="h-4 w-4" />
              Add Photos ({imageCount}/{maxImages})
            </button>
            <button
              type="button"
              onClick={handleVideoSelect}
              disabled={videoCount >= maxVideos}
              className="px-6 py-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Video className="h-4 w-4" />
              Add Videos ({videoCount}/{maxVideos})
            </button>
          </div>

          {/* File Requirements */}
          <div className="bg-gray-50 rounded-xl p-4 text-left">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-blue-500" />
                  Photo Requirements
                </h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Max size: <span className="font-semibold text-blue-600">1MB</span></li>
                  <li>• Formats: JPG, PNG, WebP</li>
                  <li>• Max photos: {maxImages}</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Video className="h-4 w-4 text-purple-500" />
                  Video Requirements
                </h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Max size: <span className="font-semibold text-purple-600">15MB</span></li>
                  <li>• Formats: .mp4, .mov, .webm</li>
                  <li>• Aspect ratio: 16:9</li>
                  <li>• Quality: 720p or 1080p</li>
                  <li>• Max videos: {maxVideos}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />

        {isProcessing && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center rounded-2xl">
            <div className="flex items-center gap-2 text-primary">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="font-semibold">Processing files...</span>
            </div>
          </div>
        )}
      </div>

      {/* Preview Grid */}
      {mediaFiles.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-900 flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            Uploaded Media ({mediaFiles.length})
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {mediaFiles.map((media) => (
              <div
                key={media.id}
                className={`relative group rounded-xl overflow-hidden border-2 ${
                  media.isValid 
                    ? 'border-green-200 bg-green-50/50' 
                    : 'border-red-200 bg-red-50/50'
                }`}
              >
                {/* Media Preview */}
                <div className="aspect-video bg-gray-100 relative">
                  {media.type === 'image' ? (
                    <img 
                      src={media.url} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="relative w-full h-full bg-black">
                      <video 
                        src={media.url} 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                        <div className="p-3 bg-white/90 rounded-full">
                          <FileVideo className="h-6 w-6 text-purple-600" />
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Overlay with remove button */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => handleRemove(media.id)}
                      className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-full transition-all hover:scale-110"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* File Info */}
                <div className="p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-gray-700 uppercase">
                      {media.type}
                    </span>
                    <span className="text-xs text-gray-600">
                      {(media.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                  </div>
                  
                  {media.isValid ? (
                    <div className="flex items-center gap-1 text-green-600 text-xs">
                      <CheckCircle className="h-3.5 w-3.5" />
                      <span className="font-medium">Valid</span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-1 text-red-600 text-xs">
                      <AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                      <span className="font-medium">{media.error}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary Stats */}
      {mediaFiles.length > 0 && (
        <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-primary/5 to-accent/5 rounded-xl border border-primary/20">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-blue-600" />
            <span className="font-semibold text-gray-900">
              {imageCount} Photo{imageCount !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="w-px h-6 bg-gray-300" />
          <div className="flex items-center gap-2">
            <Video className="h-5 w-5 text-purple-600" />
            <span className="font-semibold text-gray-900">
              {videoCount} Video{videoCount !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="ml-auto">
            {mediaFiles.every(f => f.isValid) ? (
              <div className="flex items-center gap-2 text-green-600 font-semibold">
                <CheckCircle className="h-5 w-5" />
                All files valid
              </div>
            ) : (
              <div className="flex items-center gap-2 text-red-600 font-semibold">
                <AlertCircle className="h-5 w-5" />
                Some files have errors
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
