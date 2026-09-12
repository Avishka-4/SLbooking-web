'use client';

import { useId } from 'react';
import { GOOGLE_MAPS_LINK_ERROR, normalizeGoogleMapsUrl } from '../lib/googleMaps';

export function GoogleMapsLinkField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div className="col-span-full">
      <label htmlFor={id} className="block text-sm font-semibold text-foreground mb-2">
        Exact location on Google Maps *
      </label>
      <input
        id={id}
        name="google_maps_url"
        type="url"
        required
        maxLength={2048}
        value={value}
        onChange={event => {
          event.currentTarget.setCustomValidity('');
          onChange(event.target.value);
        }}
        onBlur={event => event.currentTarget.setCustomValidity(normalizeGoogleMapsUrl(value) ? '' : GOOGLE_MAPS_LINK_ERROR)}
        aria-describedby={`${id}-help`}
        placeholder="https://maps.app.goo.gl/..."
        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white"
      />
      <p id={`${id}-help`} className="text-xs text-muted-foreground mt-1.5">
        Open Google Maps, find your exact location or drop a pin, then choose Share and Copy link.
        Visitors will see a location button that opens your pin; the URL is not displayed.
      </p>
    </div>
  );
}
