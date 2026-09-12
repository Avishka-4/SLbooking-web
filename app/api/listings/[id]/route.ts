import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';
import { splitListingMedia } from '@/app/lib/listingMedia';
import { GOOGLE_MAPS_LINK_ERROR, normalizeGoogleMapsUrl } from '@/app/lib/googleMaps';

const PUBLIC_LISTING_CATEGORIES = ['rental', 'repair', 'lifestyle', 'business', 'land'];

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const { data, error } = await supabase.rpc('get_listing_details', { p_id: params.id });
    if (error) throw error;
    if (!data) return NextResponse.json({ error: { message: 'Listing not found' } }, { status: 404 });
    if (!PUBLIC_LISTING_CATEGORIES.includes(String((data as any).category ?? ''))) {
      return NextResponse.json({ error: { message: 'Listing not found' } }, { status: 404 });
    }

    supabase.from('listings').update({ view_count: (data as any).view_count + 1 })
      .eq('id', params.id).then(() => {});

    const listing = data as Record<string, unknown>;
    const media = splitListingMedia(Array.isArray(listing.images) ? listing.images as string[] : []);
    return NextResponse.json({ ...listing, images: media.images, videos: media.videos });
  } catch (err) {
    console.error('[GET /api/listings/[id]]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch listing' } }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { data: existing } = await supabase
      .from('listings').select('id, user_id, category, google_maps_url').eq('id', params.id).maybeSingle();
    if (!existing) return NextResponse.json({ error: { message: 'Not found' } }, { status: 404 });
    if (existing.user_id !== auth.sub && auth.role !== 'admin') return forbidden();

    const body = await request.json() as Record<string, unknown>;
    const savedPin = (existing as { google_maps_url?: string | null }).google_maps_url;
    const googleMapsUrl = normalizeGoogleMapsUrl(body.google_maps_url ?? savedPin);
    // Status-only operations may still manage older listings without a pin.
    const editsContent = Object.keys(body).some(key => !['status', 'is_featured'].includes(key));
    if ((editsContent && !googleMapsUrl) || ('google_maps_url' in body && !normalizeGoogleMapsUrl(body.google_maps_url))) {
      return NextResponse.json({ error: { message: GOOGLE_MAPS_LINK_ERROR, code: 'VALIDATION_ERROR' } }, { status: 400 });
    }
    const {
      title, description, price, price_unit, district, province, address, status, is_featured, images,
      property_type, bedrooms, bathrooms, area_sqft, furnished, parking,
      land_type, area_perches, road_access, deed_type,
      vehicle_type, make, model, year, mileage_km, fuel_type, transmission, condition,
      business_type, industry, employees, annual_revenue, established_year,
      service_type, availability, tagline, contact_phone, contact_email,
      subject, level, mode, languages,
    } = body as Record<string, unknown>;

    const listingUpdate: Record<string, unknown> = {};
    if ('google_maps_url' in body) listingUpdate.google_maps_url = googleMapsUrl;
    if (title       !== undefined) listingUpdate.title       = title;
    if (description !== undefined) listingUpdate.description = description;
    if (price       !== undefined) listingUpdate.price       = price;
    if (price_unit  !== undefined) listingUpdate.price_unit  = price_unit;
    if (district    !== undefined) listingUpdate.district    = district;
    if (province    !== undefined) listingUpdate.province    = province;
    if (address     !== undefined) listingUpdate.address     = address;
    if (status      !== undefined) listingUpdate.status      = status;
    if (is_featured !== undefined) listingUpdate.is_featured = is_featured;

    if (Object.keys(listingUpdate).length) {
      const { error } = await supabase.from('listings').update(listingUpdate).eq('id', params.id);
      if (error) throw error;
    }

    const cat = existing.category as string;
    const catUpdates: Record<string, Record<string, unknown>> = {
      rental:    { property_type, bedrooms, bathrooms, area_sqft, furnished, parking },
      repair:    { service_type, tagline, contact_phone, contact_email },
      land:      { land_type, area_perches, road_access, deed_type },
      vehicle:   { vehicle_type, make, model, year, mileage_km, fuel_type, transmission, condition },
      business:  { business_type, industry, employees, annual_revenue, established_year },
      lifestyle: { service_type, availability: availability ? JSON.stringify(availability) : undefined },
      tutoring:  { subject, level, mode, languages },
    };
    const catTable: Record<string, string> = {
      rental: 'listing_rentals', repair: 'listing_repairs', land: 'listing_lands', vehicle: 'listing_vehicles',
      business: 'listing_businesses', lifestyle: 'listing_lifestyle', tutoring: 'listing_tutoring',
    };
    if (catUpdates[cat]) {
      const u = Object.fromEntries(Object.entries(catUpdates[cat]).filter(([, v]) => v !== undefined));
      if (Object.keys(u).length) {
        await supabase.from(catTable[cat] as any).update(u).eq('listing_id', params.id);
      }
    }

    if (Array.isArray(images)) {
      const { error: deleteMediaError } = await supabase
        .from('listing_images')
        .delete()
        .eq('listing_id', params.id);
      if (deleteMediaError) throw deleteMediaError;
      if (images.length > 0) {
        const mediaUrls = images.filter((url): url is string => typeof url === 'string' && url.trim() !== '');
        const { error: insertMediaError } = await supabase.from('listing_images').insert(
          mediaUrls.map((url, i) => ({ listing_id: params.id, url, sort_order: i })),
        );
        if (insertMediaError) throw insertMediaError;
      }
    }

    const { data: updated } = await supabase.from('listings').select('*').eq('id', params.id).single();
    return NextResponse.json(updated);
  } catch (err) {
    console.error('[PATCH /api/listings/[id]]', err);
    return NextResponse.json({ error: { message: 'Failed to update listing' } }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { data: existing } = await supabase
      .from('listings').select('id, user_id').eq('id', params.id).maybeSingle();
    if (!existing) return NextResponse.json({ error: { message: 'Not found' } }, { status: 404 });
    if (existing.user_id !== auth.sub && auth.role !== 'admin') return forbidden();

    await supabase.from('listings').delete().eq('id', params.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[DELETE /api/listings/[id]]', err);
    return NextResponse.json({ error: { message: 'Failed to delete listing' } }, { status: 500 });
  }
}
