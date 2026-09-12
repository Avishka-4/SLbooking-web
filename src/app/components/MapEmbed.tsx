'use client'

import { MapPin, ExternalLink } from 'lucide-react';
import { getListingMapUrl } from '../lib/googleMaps';

interface MapEmbedProps {
  location: string;
  googleMapsUrl?: string | null;
  district?: string;
  className?: string;
  height?: number;
}

export function MapEmbed({ location, district, googleMapsUrl, className = '', height = 280 }: MapEmbedProps) {
  const query = [location, district, 'Sri Lanka'].filter(Boolean).join(', ');
  const mapsUrl = getListingMapUrl(googleMapsUrl, location, district);

  return (
    <div
      className={`relative rounded-xl overflow-hidden border border-gray-200 bg-blue-50 flex flex-col items-center justify-center gap-3 ${className}`}
      style={{ height }}
    >
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: 'linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <div className="relative flex flex-col items-center gap-3 text-center px-4">
        <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center shadow-md">
          <MapPin className="h-7 w-7 text-blue-600" />
        </div>
        <div>
          <p className="font-semibold text-gray-800 text-sm">{query}</p>
          <p className="text-gray-500 text-xs mt-0.5">Location in Sri Lanka</p>
        </div>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow"
        >
          <ExternalLink className="h-4 w-4" />
          View on Google Maps
        </a>
      </div>
    </div>
  );
}
