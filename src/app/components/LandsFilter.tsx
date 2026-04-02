import { useState } from 'react';
import { TreePine, MapPin, X, Maximize } from 'lucide-react';

interface LandsFilterProps {
  onFilterChange: (filters: LandsFilters) => void;
}

export interface LandsFilters {
  district: string;
  town: string;
  minPrice: number;
  maxPrice: number;
  minArea: number;
  maxArea: number;
  areaUnit: 'perches' | 'acres';
}

const districts = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle'
];

export function LandsFilter({ onFilterChange }: LandsFilterProps) {
  const [district, setDistrict] = useState('');
  const [town, setTown] = useState('');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(100000000);
  const [minArea, setMinArea] = useState(0);
  const [maxArea, setMaxArea] = useState(100);
  const [areaUnit, setAreaUnit] = useState<'perches' | 'acres'>('perches');

  const updateFilters = (updates: Partial<LandsFilters>) => {
    const newFilters = {
      district,
      town,
      minPrice,
      maxPrice,
      minArea,
      maxArea,
      areaUnit,
      ...updates,
    };
    
    setDistrict(newFilters.district);
    setTown(newFilters.town);
    setMinPrice(newFilters.minPrice);
    setMaxPrice(newFilters.maxPrice);
    setMinArea(newFilters.minArea);
    setMaxArea(newFilters.maxArea);
    setAreaUnit(newFilters.areaUnit);
    
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    updateFilters({
      district: '',
      town: '',
      minPrice: 0,
      maxPrice: 100000000,
      minArea: 0,
      maxArea: 100,
      areaUnit: 'perches',
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5 space-y-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <TreePine className="h-5 w-5 text-primary" />
          Filter Lands
        </h3>
        <button
          onClick={clearFilters}
          className="text-xs text-primary hover:text-accent transition-colors flex items-center gap-1"
        >
          <X className="h-3 w-3" />
          Clear
        </button>
      </div>

      {/* District (Mandatory) */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          District <span className="text-red-500">*</span>
        </label>
        <select
          value={district}
          onChange={(e) => updateFilters({ district: e.target.value })}
          className="w-full px-4 py-2.5 border-2 border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm bg-white"
        >
          <option value="">Select District</option>
          {districts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* Town */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2">Town / Area</label>
        <input
          type="text"
          value={town}
          onChange={(e) => updateFilters({ town: e.target.value })}
          placeholder="e.g., Negombo, Wattala"
          className="w-full px-4 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm"
        />
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-3">Price Range (LKR)</label>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Minimum Price</label>
            <input
              type="range"
              min="0"
              max="100000000"
              step="1000000"
              value={minPrice}
              onChange={(e) => updateFilters({ minPrice: parseInt(e.target.value) })}
              className="w-full accent-primary"
            />
            <p className="text-sm font-semibold text-primary mt-1">Rs {minPrice.toLocaleString()}</p>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Maximum Price</label>
            <input
              type="range"
              min="0"
              max="100000000"
              step="1000000"
              value={maxPrice}
              onChange={(e) => updateFilters({ maxPrice: parseInt(e.target.value) })}
              className="w-full accent-primary"
            />
            <p className="text-sm font-semibold text-primary mt-1">
              {maxPrice >= 100000000 ? 'No Limit' : `Rs ${maxPrice.toLocaleString()}`}
            </p>
          </div>
        </div>
      </div>

      {/* Area Unit Toggle */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Maximize className="h-4 w-4 text-primary" />
          Area Unit
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => updateFilters({ areaUnit: 'perches' })}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              areaUnit === 'perches'
                ? 'bg-primary text-white shadow-md'
                : 'bg-gray-50 text-foreground hover:bg-primary/10 border border-gray-200'
            }`}
          >
            Perches
          </button>
          <button
            onClick={() => updateFilters({ areaUnit: 'acres' })}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              areaUnit === 'acres'
                ? 'bg-primary text-white shadow-md'
                : 'bg-gray-50 text-foreground hover:bg-primary/10 border border-gray-200'
            }`}
          >
            Acres
          </button>
        </div>
      </div>

      {/* Area Range */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-3">
          Total Area ({areaUnit})
        </label>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Minimum Area</label>
            <input
              type="range"
              min="0"
              max={areaUnit === 'perches' ? 500 : 100}
              step={areaUnit === 'perches' ? 5 : 1}
              value={minArea}
              onChange={(e) => updateFilters({ minArea: parseInt(e.target.value) })}
              className="w-full accent-primary"
            />
            <p className="text-sm font-semibold text-primary mt-1">{minArea} {areaUnit}</p>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Maximum Area</label>
            <input
              type="range"
              min="0"
              max={areaUnit === 'perches' ? 500 : 100}
              step={areaUnit === 'perches' ? 5 : 1}
              value={maxArea}
              onChange={(e) => updateFilters({ maxArea: parseInt(e.target.value) })}
              className="w-full accent-primary"
            />
            <p className="text-sm font-semibold text-primary mt-1">
              {maxArea >= (areaUnit === 'perches' ? 500 : 100) ? 'No Limit' : `${maxArea} ${areaUnit}`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
