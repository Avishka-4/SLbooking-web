import { useState } from 'react';
import { Wrench, X, DollarSign, Search } from 'lucide-react';

interface RepairFilterProps {
  onFilterChange: (filters: RepairFilters) => void;
}

export interface RepairFilters {
  district: string;
  serviceType: string;
  minPrice: string;
  maxPrice: string;
  tag: string;
}

const DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle',
];

export const REPAIR_SERVICE_TYPES = [
  { id: 'plumbing', label: 'Plumbing' },
  { id: 'electrical', label: 'Electrical' },
  { id: 'ac_repair', label: 'AC Repair' },
  { id: 'phone_electronics', label: 'Phone & Electronics' },
  { id: 'vehicle_repair', label: 'Vehicle Repair' },
  { id: 'furniture', label: 'Furniture Repair' },
  { id: 'welding', label: 'Welding & Fabrication' },
  { id: 'painting', label: 'Painting & Plastering' },
  { id: 'roofing', label: 'Roofing & Waterproofing' },
  { id: 'appliance', label: 'Appliance Repair' },
  { id: 'other', label: 'Other' },
];

export function RepairFilter({ onFilterChange }: RepairFilterProps) {
  const [district, setDistrict] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [tag, setTag] = useState('');

  const updateFilters = (updates: Partial<RepairFilters>) => {
    const newFilters: RepairFilters = {
      district,
      serviceType,
      minPrice,
      maxPrice,
      tag,
      ...updates,
    };
    setDistrict(newFilters.district);
    setServiceType(newFilters.serviceType);
    setMinPrice(newFilters.minPrice);
    setMaxPrice(newFilters.maxPrice);
    setTag(newFilters.tag);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    updateFilters({ district: '', serviceType: '', minPrice: '', maxPrice: '', tag: '' });
  };

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5 space-y-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <Wrench className="h-5 w-5 text-primary" />
          Filter Repairs
        </h3>
        <button
          onClick={clearFilters}
          className="text-xs text-primary hover:text-accent transition-colors flex items-center gap-1"
        >
          <X className="h-3 w-3" />
          Clear
        </button>
      </div>

      {/* Tag / Keyword Search */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2">Search by Tag</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary pointer-events-none" />
          <input
            type="text"
            value={tag}
            onChange={(e) => updateFilters({ tag: e.target.value })}
            placeholder="e.g., fast, 24-hour, certified..."
            className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm"
          />
        </div>
      </div>

      {/* District Selector */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2">District</label>
        <select
          value={district}
          onChange={(e) => updateFilters({ district: e.target.value })}
          className="w-full px-4 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm bg-white"
        >
          <option value="">All Districts</option>
          {DISTRICTS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* Type of Service */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-3">Type of Service</label>
        <div className="space-y-2">
          {REPAIR_SERVICE_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() => updateFilters({ serviceType: serviceType === type.id ? '' : type.id })}
              className={`w-full px-4 py-2.5 rounded-xl text-left text-sm font-medium transition-all ${
                serviceType === type.id
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-gray-50 text-foreground hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-1">
          <DollarSign className="h-4 w-4 text-primary" />
          Price Range (LKR)
        </label>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => updateFilters({ minPrice: e.target.value })}
            placeholder="Min"
            className="w-full px-3 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm"
          />
          <span className="text-muted-foreground text-sm flex-shrink-0">—</span>
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => updateFilters({ maxPrice: e.target.value })}
            placeholder="Max"
            className="w-full px-3 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm"
          />
        </div>
        {(minPrice || maxPrice) && (
          <p className="text-xs text-muted-foreground mt-1.5">
            Showing services
            {minPrice ? ` from Rs ${Number(minPrice).toLocaleString()}` : ''}
            {maxPrice ? ` up to Rs ${Number(maxPrice).toLocaleString()}` : ''}
          </p>
        )}
      </div>
    </div>
  );
}
