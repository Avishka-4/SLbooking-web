import { useState } from 'react';
import { Briefcase, MapPin, X, Users, DollarSign } from 'lucide-react';

interface BusinessesFilterProps {
  onFilterChange: (filters: BusinessesFilters) => void;
}

export interface BusinessesFilters {
  type: string;
  district: string;
  town: string;
  minCapacity: number;
  maxCapacity: number;
  minPrice: number;
  maxPrice: number;
  amenities: string[];
  cuisine: string;
}

const businessTypes = [
  { id: 'hotel', label: 'Hotels' },
  { id: 'restaurant', label: 'Restaurants' },
  { id: 'banquet', label: 'Banquet Halls' },
];

const amenitiesList = [
  'AC',
  'Non-AC',
  'Parking',
  'Poolside',
  'WiFi',
  'Bar',
  'Garden',
  'Sea View',
];

const cuisines = [
  'Sri Lankan',
  'Chinese',
  'Indian',
  'Italian',
  'Continental',
  'Seafood',
  'BBQ',
  'Vegetarian',
];

const districts = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle'
];

export function BusinessesFilter({ onFilterChange }: BusinessesFilterProps) {
  const [type, setType] = useState('');
  const [district, setDistrict] = useState('');
  const [town, setTown] = useState('');
  const [minCapacity, setMinCapacity] = useState(0);
  const [maxCapacity, setMaxCapacity] = useState(500);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(100000);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [cuisine, setCuisine] = useState('');

  const updateFilters = (updates: Partial<BusinessesFilters>) => {
    const newFilters = {
      type,
      district,
      town,
      minCapacity,
      maxCapacity,
      minPrice,
      maxPrice,
      amenities,
      cuisine,
      ...updates,
    };
    
    setType(newFilters.type);
    setDistrict(newFilters.district);
    setTown(newFilters.town);
    setMinCapacity(newFilters.minCapacity);
    setMaxCapacity(newFilters.maxCapacity);
    setMinPrice(newFilters.minPrice);
    setMaxPrice(newFilters.maxPrice);
    setAmenities(newFilters.amenities);
    setCuisine(newFilters.cuisine);
    
    onFilterChange(newFilters);
  };

  const toggleAmenity = (amenity: string) => {
    const newAmenities = amenities.includes(amenity)
      ? amenities.filter((a) => a !== amenity)
      : [...amenities, amenity];
    updateFilters({ amenities: newAmenities });
  };

  const clearFilters = () => {
    updateFilters({
      type: '',
      district: '',
      town: '',
      minCapacity: 0,
      maxCapacity: 500,
      minPrice: 0,
      maxPrice: 100000,
      amenities: [],
      cuisine: '',
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5 space-y-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-primary" />
          Filter Businesses
        </h3>
        <button
          onClick={clearFilters}
          className="text-xs text-primary hover:text-accent transition-colors flex items-center gap-1"
        >
          <X className="h-3 w-3" />
          Clear
        </button>
      </div>

      {/* Business Type */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-3">Business Type</label>
        <div className="space-y-2">
          {businessTypes.map((bt) => (
            <button
              key={bt.id}
              onClick={() => updateFilters({ type: type === bt.id ? '' : bt.id })}
              className={`w-full px-4 py-3 rounded-xl text-left text-sm font-medium transition-all ${
                type === bt.id
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-gray-50 text-foreground hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary'
              }`}
            >
              {bt.label}
            </button>
          ))}
        </div>
      </div>

      {/* District */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          District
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

      {/* Town */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2">Town / Area</label>
        <input
          type="text"
          value={town}
          onChange={(e) => updateFilters({ town: e.target.value })}
          placeholder="e.g., Wellawatte, Mount Lavinia"
          className="w-full px-4 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm"
        />
      </div>

      {/* Seating Capacity */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          Seating Capacity
        </label>
        <div className="space-y-3">
          <input
            type="range"
            min="0"
            max="500"
            step="10"
            value={maxCapacity}
            onChange={(e) => updateFilters({ maxCapacity: parseInt(e.target.value) })}
            className="w-full accent-primary"
          />
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">0</span>
            <span className="font-semibold text-primary">Up to {maxCapacity} seats</span>
            <span className="text-muted-foreground">500+</span>
          </div>
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-primary" />
          Price per Plate/Room
        </label>
        <div className="space-y-3">
          <input
            type="range"
            min="0"
            max="100000"
            step="1000"
            value={maxPrice}
            onChange={(e) => updateFilters({ maxPrice: parseInt(e.target.value) })}
            className="w-full accent-primary"
          />
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Rs 0</span>
            <span className="font-semibold text-primary">Up to Rs {maxPrice.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Amenities */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-3">Amenities</label>
        <div className="grid grid-cols-2 gap-2">
          {amenitiesList.map((amenity) => (
            <button
              key={amenity}
              onClick={() => toggleAmenity(amenity)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                amenities.includes(amenity)
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-gray-50 text-foreground hover:bg-primary/10 border border-gray-200'
              }`}
            >
              {amenity}
            </button>
          ))}
        </div>
      </div>

      {/* Cuisine */}
      {type === 'restaurant' && (
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">Cuisine Type</label>
          <select
            value={cuisine}
            onChange={(e) => updateFilters({ cuisine: e.target.value })}
            className="w-full px-4 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm bg-white"
          >
            <option value="">All Cuisines</option>
            {cuisines.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
