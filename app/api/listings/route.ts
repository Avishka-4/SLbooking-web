import { GOOGLE_MAPS_LINK_ERROR, normalizeGoogleMapsUrl } from '@/app/lib/googleMaps';
import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized } from '@/lib/auth';
import { splitListingMedia } from '@/app/lib/listingMedia';

const PUBLIC_LISTING_CATEGORIES = ['rental', 'repair', 'lifestyle', 'business', 'land'] as const;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const district = searchParams.get('district');
  const status   = searchParams.get('status') ?? 'active';
  const q        = searchParams.get('q');
  const userId   = searchParams.get('user_id');
  const featured = searchParams.get('featured');
  const page     = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit    = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10)));
  const offset   = (page - 1) * limit;

  try {
    let query = supabase.from('listings_with_stats').select('*', { count: 'exact' });

    if (category && !PUBLIC_LISTING_CATEGORIES.includes(category as any)) {
      return NextResponse.json({ data: [], meta: { page, limit, total: 0, pages: 0 } });
    }
    if (category) query = query.eq('category', category);
    else query = query.in('category', [...PUBLIC_LISTING_CATEGORIES]);
    if (district) query = query.eq('district', district);
    if (status !== 'all') query = query.eq('status', status);
    if (userId)  query = query.eq('user_id', userId);
    if (featured === 'true') query = query.eq('is_featured', true);
    if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);

    query = query
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data, count, error } = await query;
    if (error) throw error;

    const total = count ?? 0;
    const listings = (data ?? []).map(listing => {
      const media = splitListingMedia(Array.isArray(listing.images) ? listing.images : []);
      return { ...listing, images: media.images, videos: media.videos };
    });
    return NextResponse.json({
      data: listings,
      meta: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('[GET /api/listings]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch listings' } }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  let listingId: string | null = null;
  try {
    const body = await request.json() as Record<string, unknown>;
    const googleMapsUrl = normalizeGoogleMapsUrl(body.google_maps_url);
    if (!googleMapsUrl) {
      return NextResponse.json({ error: { message: GOOGLE_MAPS_LINK_ERROR, code: 'VALIDATION_ERROR' } }, { status: 400 });
    }
    const {
      category, title, description, price, price_unit,
      district, province, address, images = [],
      property_type, bedrooms, bathrooms, area_sqft, furnished, parking,
      land_type, area_perches, road_access, deed_type,
      business_type, industry, employees, annual_revenue, established_year,
      service_type, availability, tagline, contact_phone, contact_email,
    } = body as Record<string, unknown>;

    if (!category || !title || !district) {
      return NextResponse.json(
        { error: { message: 'category, title and district are required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }
    if (!PUBLIC_LISTING_CATEGORIES.includes(category as any)) {
      return NextResponse.json(
        { error: { message: 'category must be rental, repair, lifestyle, business, or land', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const { data: listing, error: listingErr } = await supabase
      .from('listings')
      .insert({
        user_id: auth.sub, category, title, description: description ?? null,
        price: price ?? null, price_unit: price_unit ?? null,
        district, province: province ?? '', address: address ?? null,
        google_maps_url: googleMapsUrl,
        contact_phone: contact_phone ?? null,
        status: 'active',
      })
      .select()
      .single();
    if (listingErr || !listing) throw listingErr ?? new Error('Listing insert failed');
    listingId = listing.id;

    const catInserts: Record<string, object> = {
      rental:    { listing_id: listing.id, property_type: property_type ?? null, bedrooms: bedrooms ?? null, bathrooms: bathrooms ?? null, area_sqft: area_sqft ?? null, furnished: furnished ?? null, parking: parking ?? null },
      repair:    { listing_id: listing.id, service_type: service_type ?? null, tagline: tagline ?? null, contact_phone: contact_phone ?? null, contact_email: contact_email ?? null },
      land:      { listing_id: listing.id, land_type: land_type ?? null, area_perches: area_perches ?? null, road_access: road_access ?? null, deed_type: deed_type ?? null },
      business:  { listing_id: listing.id, business_type: business_type ?? null, industry: industry ?? null, employees: employees ?? null, annual_revenue: annual_revenue ?? null, established_year: established_year ?? null },
      lifestyle: { listing_id: listing.id, service_type: service_type ?? null, availability: availability ? JSON.stringify(availability) : null },
    };
    const catTable: Record<string, string> = {
      rental: 'listing_rentals', repair: 'listing_repairs', land: 'listing_lands',
      business: 'listing_businesses', lifestyle: 'listing_lifestyle',
    };
    if (catInserts[category as string]) {
      const { error: categoryError } = await supabase
        .from(catTable[category as string] as any)
        .insert(catInserts[category as string]);
      if (categoryError) throw categoryError;
    }

    if (Array.isArray(images) && images.length > 0) {
      const mediaUrls = images.filter((url): url is string => typeof url === 'string' && url.trim() !== '');
      const { error: mediaError } = await supabase.from('listing_images').insert(
        mediaUrls.map((url, i) => ({ listing_id: listing.id, url, sort_order: i })),
      );
      if (mediaError) throw mediaError;
    }

    return NextResponse.json(listing, { status: 201 });
  } catch (err) {
    if (listingId) await supabase.from('listings').delete().eq('id', listingId);
    console.error('[POST /api/listings]', err);
    return NextResponse.json({ error: { message: 'Failed to create listing' } }, { status: 500 });
  }
}
