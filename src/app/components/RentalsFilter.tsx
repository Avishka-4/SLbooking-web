import { useState, useRef, useEffect } from 'react';
import { MapPin, Users, Calendar, ChevronDown, X } from 'lucide-react';

interface RentalsFilterProps {
  onFilterChange: (filters: RentalsFilters) => void;
}

export interface RentalsFilters {
  location: string;
  district: string;
  localAdults: number;
  localChildren: number;
  foreignAdults: number;
  foreignChildren: number;
  checkIn: string;
  checkOut: string;
}

const districts = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle'
];

export function RentalsFilter({ onFilterChange }: RentalsFilterProps) {
  const [location, setLocation] = useState('');
  const [district, setDistrict] = useState('');
  const [localAdults, setLocalAdults] = useState(0);
  const [localChildren, setLocalChildren] = useState(0);
  const [foreignAdults, setForeignAdults] = useState(0);
  const [foreignChildren, setForeignChildren] = useState(0);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [showDatePicker, setShowDatePicker] = useState<'checkIn' | 'checkOut' | null>(null);
  const [showGuestPicker, setShowGuestPicker] = useState(false);
  const guestPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (guestPickerRef.current && !guestPickerRef.current.contains(e.target as Node)) {
        setShowGuestPicker(false);
      }
    }
    if (showGuestPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showGuestPicker]);

  const updateFilters = (updates: Partial<RentalsFilters>) => {
    const newFilters = {
      location,
      district,
      localAdults,
      localChildren,
      foreignAdults,
      foreignChildren,
      checkIn,
      checkOut,
      ...updates,
    };
    
    setLocation(newFilters.location);
    setDistrict(newFilters.district);
    setLocalAdults(newFilters.localAdults);
    setLocalChildren(newFilters.localChildren);
    setForeignAdults(newFilters.foreignAdults);
    setForeignChildren(newFilters.foreignChildren);
    setCheckIn(newFilters.checkIn);
    setCheckOut(newFilters.checkOut);
    
    onFilterChange(newFilters);
  };

  const totalGuests = localAdults + localChildren + foreignAdults + foreignChildren;

  const clearFilters = () => {
    updateFilters({
      location: '',
      district: '',
      localAdults: 0,
      localChildren: 0,
      foreignAdults: 0,
      foreignChildren: 0,
      checkIn: '',
      checkOut: '',
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5 space-y-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          Search Filters
        </h3>
        <button
          onClick={clearFilters}
          className="text-xs text-primary hover:text-accent transition-colors flex items-center gap-1"
        >
          <X className="h-3 w-3" />
          Clear
        </button>
      </div>

      {/* Location Input */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2">Location / Town</label>
        <input
          type="text"
          value={location}
          onChange={(e) => updateFilters({ location: e.target.value })}
          placeholder="e.g., Bentota, Mirissa"
          className="w-full px-4 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm"
        />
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
          {districts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* Guests Picker */}
      <div className="relative z-20" ref={guestPickerRef}>
        <label className="block text-sm font-semibold text-foreground mb-2">Guests</label>
        <button
          onClick={() => setShowGuestPicker(!showGuestPicker)}
          className="w-full px-4 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm text-left flex items-center justify-between bg-white hover:border-primary transition-colors"
        >
          <span className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            {totalGuests > 0 ? `${totalGuests} Guest${totalGuests > 1 ? 's' : ''}` : 'Select guests'}
          </span>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </button>

        {showGuestPicker && (
          <div className="absolute z-50 top-full mt-2 w-full bg-white border border-border rounded-2xl shadow-xl p-4 space-y-4">
            {/* Local Adults */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Local Adults</p>
                <p className="text-xs text-muted-foreground">Age 13+</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updateFilters({ localAdults: Math.max(0, localAdults - 1) })}
                  className="w-8 h-8 rounded-lg border border-border hover:bg-primary hover:text-white hover:border-primary transition-colors"
                >
                  −
                </button>
                <span className="w-8 text-center font-semibold">{localAdults}</span>
                <button
                  onClick={() => updateFilters({ localAdults: localAdults + 1 })}
                  className="w-8 h-8 rounded-lg border border-border hover:bg-primary hover:text-white hover:border-primary transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Local Children */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Local Children</p>
                <p className="text-xs text-muted-foreground">Age 2-12</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updateFilters({ localChildren: Math.max(0, localChildren - 1) })}
                  className="w-8 h-8 rounded-lg border border-border hover:bg-primary hover:text-white hover:border-primary transition-colors"
                >
                  −
                </button>
                <span className="w-8 text-center font-semibold">{localChildren}</span>
                <button
                  onClick={() => updateFilters({ localChildren: localChildren + 1 })}
                  className="w-8 h-8 rounded-lg border border-border hover:bg-primary hover:text-white hover:border-primary transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Foreign Adults */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Foreign Adults</p>
                <p className="text-xs text-muted-foreground">Age 13+</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updateFilters({ foreignAdults: Math.max(0, foreignAdults - 1) })}
                  className="w-8 h-8 rounded-lg border border-border hover:bg-primary hover:text-white hover:border-primary transition-colors"
                >
                  −
                </button>
                <span className="w-8 text-center font-semibold">{foreignAdults}</span>
                <button
                  onClick={() => updateFilters({ foreignAdults: foreignAdults + 1 })}
                  className="w-8 h-8 rounded-lg border border-border hover:bg-primary hover:text-white hover:border-primary transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Foreign Children */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Foreign Children</p>
                <p className="text-xs text-muted-foreground">Age 2-12</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updateFilters({ foreignChildren: Math.max(0, foreignChildren - 1) })}
                  className="w-8 h-8 rounded-lg border border-border hover:bg-primary hover:text-white hover:border-primary transition-colors"
                >
                  −
                </button>
                <span className="w-8 text-center font-semibold">{foreignChildren}</span>
                <button
                  onClick={() => updateFilters({ foreignChildren: foreignChildren + 1 })}
                  className="w-8 h-8 rounded-lg border border-border hover:bg-primary hover:text-white hover:border-primary transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={() => setShowGuestPicker(false)}
              className="w-full px-4 py-2 bg-primary text-white rounded-xl hover:bg-accent transition-colors text-sm font-semibold"
            >
              Done
            </button>
          </div>
        )}
      </div>

      {/* Check-in Date */}
      <div className="relative">
        <label className="block text-sm font-semibold text-foreground mb-2">Check-in</label>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary pointer-events-none z-10" />
          <input
            type="date"
            value={checkIn}
            onChange={(e) => updateFilters({ checkIn: e.target.value })}
            className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm cursor-pointer"
            style={{ colorScheme: 'light' }}
          />
        </div>
      </div>

      {/* Check-out Date */}
      <div className="relative">
        <label className="block text-sm font-semibold text-foreground mb-2">Check-out</label>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary pointer-events-none z-10" />
          <input
            type="date"
            value={checkOut}
            onChange={(e) => updateFilters({ checkOut: e.target.value })}
            min={checkIn}
            className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm cursor-pointer"
            style={{ colorScheme: 'light' }}
          />
        </div>
      </div>

      {/* Nights + stay summary */}
      {(() => {
        if (!checkIn || !checkOut) return null;
        const nights = Math.ceil(
          (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)
        );
        if (nights <= 0) return null;
        return (
          <div className="bg-primary/8 border border-primary/20 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-primary">
                {nights} night{nights !== 1 ? 's' : ''} selected
              </span>
              {totalGuests > 0 && (
                <span className="text-xs text-muted-foreground font-medium">
                  {totalGuests} guest{totalGuests !== 1 ? 's' : ''}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Total prices shown on matching listings
            </p>
          </div>
        );
      })()}
    </div>
  );
}