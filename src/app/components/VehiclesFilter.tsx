import { useState } from 'react';
import { Car, MapPin, X } from 'lucide-react';

interface VehiclesFilterProps {
  onFilterChange: (filters: VehiclesFilters) => void;
}

export interface VehiclesFilters {
  type: string;
  district: string;
}

const vehicleTypes = [
  { id: 'car', label: 'Cars', icon: '🚗' },
  { id: 'suv', label: 'SUVs', icon: '🚙' },
  { id: 'motorbike', label: 'Motorbikes', icon: '🏍️' },
];

const districts = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle'
];

export function VehiclesFilter({ onFilterChange }: VehiclesFilterProps) {
  const [type, setType] = useState('');
  const [district, setDistrict] = useState('');
  const [showDistrictPicker, setShowDistrictPicker] = useState(false);

  const updateFilters = (updates: Partial<VehiclesFilters>) => {
    const newFilters = {
      type,
      district,
      ...updates,
    };
    
    setType(newFilters.type);
    setDistrict(newFilters.district);
    
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    updateFilters({ type: '', district: '' });
  };

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5 space-y-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <Car className="h-5 w-5 text-primary" />
          Filter Vehicles
        </h3>
        <button
          onClick={clearFilters}
          className="text-xs text-primary hover:text-accent transition-colors flex items-center gap-1"
        >
          <X className="h-3 w-3" />
          Clear
        </button>
      </div>

      {/* Vehicle Type */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-3">Vehicle Type</label>
        <div className="space-y-2">
          {vehicleTypes.map((vt) => (
            <button
              key={vt.id}
              onClick={() => updateFilters({ type: type === vt.id ? '' : vt.id })}
              className={`w-full px-4 py-3 rounded-xl text-left text-sm font-medium transition-all flex items-center gap-3 ${
                type === vt.id
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-gray-50 text-foreground hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary'
              }`}
            >
              <span className="text-2xl">{vt.icon}</span>
              {vt.label}
            </button>
          ))}
        </div>
      </div>

      {/* District Selector with Popup */}
      <div className="relative">
        <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          District
        </label>
        <button
          onClick={() => setShowDistrictPicker(!showDistrictPicker)}
          className="w-full px-4 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm text-left flex items-center justify-between bg-white hover:border-primary transition-colors"
        >
          <span className={district ? 'text-foreground' : 'text-muted-foreground'}>
            {district || 'Select District'}
          </span>
          <MapPin className="h-4 w-4 text-muted-foreground" />
        </button>

        {showDistrictPicker && (
          <>
            {/* Overlay */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setShowDistrictPicker(false)}
            />
            {/* Popup */}
            <div className="absolute z-50 top-full mt-2 w-full bg-white border-2 border-primary rounded-2xl shadow-2xl max-h-80 overflow-y-auto">
              <div className="sticky top-0 bg-gradient-to-r from-primary to-accent p-3 rounded-t-2xl">
                <p className="text-white font-bold text-sm">Select District</p>
              </div>
              <div className="p-2">
                <button
                  onClick={() => {
                    updateFilters({ district: '' });
                    setShowDistrictPicker(false);
                  }}
                  className={`w-full px-4 py-2.5 rounded-xl text-left text-sm transition-all mb-1 ${
                    district === ''
                      ? 'bg-primary text-white font-semibold'
                      : 'hover:bg-gray-50 text-foreground'
                  }`}
                >
                  All Districts
                </button>
                {districts.map((d) => (
                  <button
                    key={d}
                    onClick={() => {
                      updateFilters({ district: d });
                      setShowDistrictPicker(false);
                    }}
                    className={`w-full px-4 py-2.5 rounded-xl text-left text-sm transition-all mb-1 ${
                      district === d
                        ? 'bg-primary text-white font-semibold'
                        : 'hover:bg-gray-50 text-foreground'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
