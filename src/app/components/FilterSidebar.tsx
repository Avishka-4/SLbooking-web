import { Search, MapPin } from 'lucide-react';
import { useState } from 'react';

export function FilterSidebar() {
  const [searchLocation, setSearchLocation] = useState('');

  return (
    <div className="bg-white rounded-2xl p-5 border border-border shadow-sm sticky top-32 space-y-5">
      {/* Search Location */}
      <div>
        <h3 className="text-sm text-gray-700 mb-3" style={{ fontWeight: 600 }}>Search by Location</h3>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            placeholder="e.g., Colombo, Galle, Kandy"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-gray-50 text-sm"
          />
        </div>
        <p className="text-xs text-gray-400 mt-2">Search for listings in your area</p>
      </div>

      <div className="border-t border-gray-100 pt-5">
        <h3 className="text-sm text-gray-700 mb-3" style={{ fontWeight: 600 }}>Quick Search Tips</h3>
        <ul className="space-y-2 text-xs text-gray-500">
          <li className="flex items-start gap-2">
            <Search className="h-3 w-3 mt-0.5 text-primary flex-shrink-0" />
            <span>Use specific city names for best results</span>
          </li>
          <li className="flex items-start gap-2">
            <Search className="h-3 w-3 mt-0.5 text-primary flex-shrink-0" />
            <span>Try neighborhoods like "Colombo 3" or "Galle Fort"</span>
          </li>
          <li className="flex items-start gap-2">
            <Search className="h-3 w-3 mt-0.5 text-primary flex-shrink-0" />
            <span>Leave blank to see all listings</span>
          </li>
        </ul>
      </div>
    </div>
  );
}