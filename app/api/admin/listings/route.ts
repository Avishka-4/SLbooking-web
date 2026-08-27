import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAdminAuth, unauthorized } from '@/lib/auth';

const ADMIN_LISTING_CATEGORIES = ['rental', 'lifestyle', 'business', 'land'] as const;
type AdminListingCategory = (typeof ADMIN_LISTING_CATEGORIES)[number];
const db = supabase as any;

const schemaNotReady = () => NextResponse.json(
  {
    error: {
      message: 'Admin listing database setup is incomplete. Apply migration 014_admin_managed_listings.sql and try again.',
      code: 'ADMIN_LISTING_SCHEMA_NOT_READY',
    },
  },
  { status: 503 },
);

function isAdminListingSchemaMissing(error: unknown) {
  const value = error as { code?: string; message?: string } | null;
  const message = value?.message?.toLowerCase() ?? '';
  return value?.code === '42703'
    || value?.code === 'PGRST204'
    || message.includes('contact_phone')
    || message.includes('created_by_admin');
}

export async function GET(request: NextRequest) {
  const auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  const { searchParams } = new URL(request.url);
  if (searchParams.get('check') === 'create') {
    const { error } = await db
      .from('listings')
      .select('id, contact_phone, created_by_admin')
      .limit(1);
    if (isAdminListingSchemaMissing(error)) return schemaNotReady();
    if (error) {
      console.error('[GET /api/admin/listings?check=create]', error);
      return NextResponse.json({ error: { message: 'Could not verify listing setup' } }, { status: 500 });
    }
    return NextResponse.json({ ready: true });
  }

  const status   = searchParams.get('status');
  const category = searchParams.get('category');
  const page     = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit    = Math.min(100, parseInt(searchParams.get('limit') ?? '20', 10));
  const offset   = (page - 1) * limit;

  try {
    let query = db.from('listings_with_stats').select('*', { count: 'exact' });
    if (status)   query = query.eq('status', status);
    if (category) query = query.eq('category', category);
    query = query.order('created_at', { ascending: false }).range(offset, offset + limit - 1);

    const { data, count, error } = await query;
    if (error) throw error;

    const total = count ?? 0;
    return NextResponse.json({
      data: data ?? [],
      meta: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('[GET /api/admin/listings]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch listings' } }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  let listingId: string | null = null;
  try {
    const body = await request.json() as Record<string, unknown>;
    const category = String(body.category ?? '') as AdminListingCategory;
    const title = String(body.title ?? '').trim();
    const description = String(body.description ?? '').trim();
    const district = String(body.district ?? '').trim();
    const contactPhone = String(body.contact_phone ?? '').trim();
    const durationDays = Number(body.duration_days ?? 30);

    if (!ADMIN_LISTING_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { error: { message: 'category must be rental, lifestyle, business, or land', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }
    if (!title || !description || !district || !contactPhone) {
      return NextResponse.json(
        { error: { message: 'title, description, district, and contact_phone are required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }
    if (contactPhone.length > 20) {
      return NextResponse.json(
        { error: { message: 'contact_phone must be 20 characters or fewer', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }
    if (!Number.isInteger(durationDays) || durationDays < 1 || durationDays > 3650) {
      return NextResponse.json(
        { error: { message: 'duration_days must be between 1 and 3650', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const expiresAt = new Date(Date.now() + durationDays * 86_400_000).toISOString();
    const { data: listing, error: listingError } = await db
      .from('listings')
      .insert({
        user_id: null,
        category,
        title,
        description,
        price: body.price ?? null,
        price_unit: body.price_unit ?? null,
        district,
        province: String(body.province ?? ''),
        address: body.address ?? null,
        contact_phone: contactPhone,
        created_by_admin: true,
        status: 'active',
        expires_at: expiresAt,
      })
      .select('*')
      .single();
    if (listingError || !listing) throw listingError ?? new Error('Listing insert failed');
    listingId = listing.id;

    const categoryRows: Record<AdminListingCategory, Record<string, unknown>> = {
      rental: {
        listing_id: listing.id,
        property_type: body.property_type ?? null,
        bedrooms: body.bedrooms ?? null,
        bathrooms: body.bathrooms ?? null,
        area_sqft: body.area_sqft ?? null,
        furnished: body.furnished ?? null,
        parking: body.parking ?? null,
      },
      lifestyle: {
        listing_id: listing.id,
        service_type: body.service_type ?? null,
        availability: body.availability ?? null,
      },
      business: {
        listing_id: listing.id,
        business_type: body.business_type ?? null,
        industry: body.industry ?? null,
        employees: body.employees ?? null,
        annual_revenue: body.annual_revenue ?? null,
        established_year: body.established_year ?? null,
      },
      land: {
        listing_id: listing.id,
        land_type: body.land_type ?? null,
        area_perches: body.area_perches ?? null,
        road_access: body.road_access ?? null,
        deed_type: body.deed_type ?? null,
      },
    };
    const categoryTables: Record<AdminListingCategory, string> = {
      rental: 'listing_rentals',
      lifestyle: 'listing_lifestyle',
      business: 'listing_businesses',
      land: 'listing_lands',
    };

    const { error: categoryError } = await db
      .from(categoryTables[category] as any)
      .insert(categoryRows[category]);
    if (categoryError) throw categoryError;

    const images = Array.isArray(body.images)
      ? body.images.filter((url): url is string => typeof url === 'string' && url.trim() !== '')
      : [];
    if (images.length) {
      const { error: imageError } = await db.from('listing_images').insert(
        images.map((url, index) => ({ listing_id: listing.id, url, sort_order: index })),
      );
      if (imageError) throw imageError;
    }

    return NextResponse.json(
      { ...listing, created_by_admin: true, contact_phone: contactPhone, expires_at: expiresAt },
      { status: 201 },
    );
  } catch (err) {
    if (listingId) await db.from('listings').delete().eq('id', listingId);
    console.error('[POST /api/admin/listings]', err);
    if (isAdminListingSchemaMissing(err)) return schemaNotReady();
    return NextResponse.json({ error: { message: 'Failed to create admin listing' } }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  try {
    const { ids, status, is_featured } = await request.json() as {
      ids?: string[]; status?: string; is_featured?: boolean;
    };

    if (!ids?.length) {
      return NextResponse.json(
        { error: { message: 'ids array is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const update: Record<string, unknown> = {};
    if (status      !== undefined) update.status      = status;
    if (is_featured !== undefined) update.is_featured = is_featured;

    if (status === 'active') {
      const { data: rows, error: expiryError } = await db
        .from('listings')
        .select('id, expires_at')
        .in('id', ids);
      if (expiryError) throw expiryError;
      const needsExpiry = (rows ?? [])
        .filter(row => !row.expires_at || new Date(row.expires_at).getTime() <= Date.now())
        .map(row => row.id);
      if (needsExpiry.length) {
        const expiresAt = new Date(Date.now() + 30 * 86_400_000).toISOString();
        const { error: resetExpiryError } = await db
          .from('listings')
          .update({ expires_at: expiresAt })
          .in('id', needsExpiry);
        if (resetExpiryError) throw resetExpiryError;
      }
    }

    if (!Object.keys(update).length) {
      return NextResponse.json(
        { error: { message: 'Nothing to update', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const { error } = await db.from('listings').update(update).in('id', ids);
    if (error) throw error;

    return NextResponse.json({ success: true, updated: ids.length });
  } catch (err) {
    console.error('[PATCH /api/admin/listings]', err);
    return NextResponse.json({ error: { message: 'Failed to update listings' } }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  const id = new URL(request.url).searchParams.get('id');
  if (!id) {
    return NextResponse.json(
      { error: { message: 'id is required', code: 'VALIDATION_ERROR' } },
      { status: 400 },
    );
  }

  try {
    const { data, error } = await db
      .from('listings')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      return NextResponse.json({ error: { message: 'Listing not found' } }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[DELETE /api/admin/listings]', err);
    return NextResponse.json({ error: { message: 'Failed to delete listing' } }, { status: 500 });
  }
}
