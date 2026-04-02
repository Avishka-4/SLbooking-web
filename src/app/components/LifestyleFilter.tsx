import { useState } from 'react';
import { Settings, MapPin, X } from 'lucide-react';

interface LifestyleFilterProps {
  onFilterChange: (filters: LifestyleFilters) => void;
}

export interface LifestyleFilters {
  category: string;
  district: string;
}

const categories = [
  { id: 'coats', label: 'Coat Rentals' },
  { id: 'sarees', label: 'Saree Rentals' },
  { id: 'wedding', label: 'Wedding Dresses' },
  { id: 'hair', label: 'Hair Styling & Salons' },
  { id: 'massage', label: 'Massage Centers' },
  { id: 'spa', label: 'Spas & Wellness' },
];

const districts = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle'
];

export function LifestyleFilter({ onFilterChange }: LifestyleFilterProps) {
  const [category, setCategory] = useState('');
  const [district, setDistrict] = useState('');

  const updateFilters = (updates: Partial<LifestyleFilters>) => {
    const newFilters = {
      category,
      district,
      ...updates,
    };
    
    setCategory(newFilters.category);
    setDistrict(newFilters.district);
    
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    updateFilters({ category: '', district: '' });
  };

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5 space-y-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          Filter Services
        </h3>
        <button
          onClick={clearFilters}
          className="text-xs text-primary hover:text-accent transition-colors flex items-center gap-1"
        >
          <X className="h-3 w-3" />
          Clear
        </button>
      </div>

      {/* Category Selection */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-3">Service Category</label>
        <div className="space-y-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => updateFilters({ category: category === cat.id ? '' : cat.id })}
              className={`w-full px-4 py-3 rounded-xl text-left text-sm font-medium transition-all ${
                category === cat.id
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-gray-50 text-foreground hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* District Filter */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          Nearest District
        </label>
        <select
          value={district}
          onChange={(e) => updateFilters({ district: e.target.value })}
          className="w-full px-4 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm bg-white"
        >
          <option value="">All Districts</option>
          {districts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
