import { GOOGLE_MAPS_LINK_ERROR, normalizeGoogleMapsUrl } from '@/app/lib/googleMaps';
import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAdminAuth, unauthorized } from '@/lib/auth';

const ADMIN_LISTING_CATEGORIES = ['rental', 'repair', 'lifestyle', 'business', 'land'] as const;
type AdminListingCategory = (typeof ADMIN_LISTING_CATEGORIES)[number];
const db = supabase as any;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const schemaNotReady = () => NextResponse.json(
  {
    error: {
      message: 'Admin listing database setup is incomplete. Apply migrations through 018_listing_google_maps.sql and try again.',
      code: 'ADMIN_LISTING_SCHEMA_NOT_READY',
    },
  },
  { status: 503 },
);

function isAdminListingSchemaMissing(error: unknown) {
  const value = error as { code?: string; message?: string } | null;
  const message = value?.message?.toLowerCase() ?? '';
  return value?.code === '42703'
    || value?.code === '42P01'
    || value?.code === 'PGRST204'
    || message.includes('contact_phone')
    || message.includes('created_by_admin')
    || message.includes('google_maps_url')
    || message.includes('listing_repairs');
}

export async function GET(request: NextRequest) {
  const auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  const { searchParams } = new URL(request.url);
  if (searchParams.get('check') === 'create') {
    const [{ error: listingError }, { error: repairError }] = await Promise.all([
      db.from('listings').select('id, contact_phone, created_by_admin, google_maps_url').limit(1),
      db.from('listing_repairs').select('listing_id').limit(1),
    ]);
    const error = listingError ?? repairError;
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
    const googleMapsUrl = normalizeGoogleMapsUrl(body.google_maps_url);
    if (!googleMapsUrl) {
      return NextResponse.json({ error: { message: GOOGLE_MAPS_LINK_ERROR, code: 'VALIDATION_ERROR' } }, { status: 400 });
    }
    const category = String(body.category ?? '') as AdminListingCategory;
    const title = String(body.title ?? '').trim();
    const description = String(body.description ?? '').trim();
    const district = String(body.district ?? '').trim();
    const contactPhone = String(body.contact_phone ?? '').trim();
    const durationDays = Number(body.duration_days ?? 30);
    const ownerUserId = typeof body.user_id === 'string' && body.user_id.trim()
      ? body.user_id.trim()
      : null;

    if (!ADMIN_LISTING_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { error: { message: 'category must be rental, repair, lifestyle, business, or land', code: 'VALIDATION_ERROR' } },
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
    if (ownerUserId && !UUID_PATTERN.test(ownerUserId)) {
      return NextResponse.json(
        { error: { message: 'user_id must be a valid user account ID', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }
    if (ownerUserId) {
      const { data: owner, error: ownerError } = await db
        .from('users')
        .select('id, role')
        .eq('id', ownerUserId)
        .maybeSingle();
      if (ownerError) throw ownerError;
      if (!owner) {
        return NextResponse.json(
          { error: { message: 'The selected user account no longer exists', code: 'USER_NOT_FOUND' } },
          { status: 404 },
        );
      }
      if (owner.role === 'admin') {
        return NextResponse.json(
          { error: { message: 'Listings can only be assigned to a user account', code: 'TRANSFER_NOT_ALLOWED' } },
          { status: 409 },
        );
      }
    }

    const expiresAt = new Date(Date.now() + durationDays * 86_400_000).toISOString();
    const { data: listing, error: listingError } = await db
      .from('listings')
      .insert({
        user_id: ownerUserId,
        category,
        title,
        description,
        price: body.price ?? null,
        price_unit: body.price_unit ?? null,
        district,
        province: String(body.province ?? ''),
        address: body.address ?? null,
        google_maps_url: googleMapsUrl,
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
      repair: {
        listing_id: listing.id,
        service_type: body.repair_service_type ?? body.service_type ?? null,
        tagline: body.tagline ?? null,
        contact_phone: body.contact_phone ?? null,
        contact_email: body.contact_email ?? null,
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
      repair: 'listing_repairs',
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
    const { ids, status, is_featured, owner_user_id } = await request.json() as {
      ids?: string[]; status?: string; is_featured?: boolean; owner_user_id?: string;
    };

    if (!ids?.length) {
      return NextResponse.json(
        { error: { message: 'ids array is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    if (owner_user_id !== undefined) {
      if (ids.length !== 1) {
        return NextResponse.json(
          { error: { message: 'Ownership can only be transferred for one listing at a time', code: 'VALIDATION_ERROR' } },
          { status: 400 },
        );
      }
      if (!UUID_PATTERN.test(ids[0])) {
        return NextResponse.json(
          { error: { message: 'Listing ID is invalid', code: 'VALIDATION_ERROR' } },
          { status: 400 },
        );
      }
      if (status !== undefined || is_featured !== undefined) {
        return NextResponse.json(
          { error: { message: 'Transfer ownership in a separate request', code: 'VALIDATION_ERROR' } },
          { status: 400 },
        );
      }
      if (typeof owner_user_id !== 'string') {
        return NextResponse.json(
          { error: { message: 'owner_user_id must be a user account ID', code: 'VALIDATION_ERROR' } },
          { status: 400 },
        );
      }

      const ownerUserId = owner_user_id.trim();
      if (!UUID_PATTERN.test(ownerUserId)) {
        return NextResponse.json(
          { error: { message: 'owner_user_id must be a valid user account ID', code: 'VALIDATION_ERROR' } },
          { status: 400 },
        );
      }

      const [{ data: owner, error: ownerError }, { data: listing, error: listingError }] = await Promise.all([
        db.from('users').select('id, role').eq('id', ownerUserId).maybeSingle(),
        db.from('listings').select('id, user_id, created_by_admin').eq('id', ids[0]).maybeSingle(),
      ]);
      if (ownerError) throw ownerError;
      if (listingError) throw listingError;
      if (!owner) {
        return NextResponse.json(
          { error: { message: 'The selected user account no longer exists', code: 'USER_NOT_FOUND' } },
          { status: 404 },
        );
      }
      if (owner.role === 'admin') {
        return NextResponse.json(
          { error: { message: 'Listings can only be transferred to a user account', code: 'TRANSFER_NOT_ALLOWED' } },
          { status: 409 },
        );
      }
      if (!listing) {
        return NextResponse.json(
          { error: { message: 'Listing not found', code: 'LISTING_NOT_FOUND' } },
          { status: 404 },
        );
      }
      if (!listing.created_by_admin) {
        return NextResponse.json(
          { error: { message: 'Only admin-created listings can be transferred this way', code: 'TRANSFER_NOT_ALLOWED' } },
          { status: 409 },
        );
      }
      if (listing.user_id === ownerUserId) {
        return NextResponse.json({ success: true, updated: 0, owner_user_id: ownerUserId });
      }

      let transferQuery = db
        .from('listings')
        .update({ user_id: ownerUserId })
        .eq('id', ids[0])
        .eq('created_by_admin', true);
      transferQuery = listing.user_id === null
        ? transferQuery.is('user_id', null)
        : transferQuery.eq('user_id', listing.user_id);

      const { data: transferred, error: transferError } = await transferQuery
        .select('id')
        .maybeSingle();
      if (transferError) throw transferError;
      if (!transferred) {
        return NextResponse.json(
          { error: { message: 'Listing ownership changed before the transfer completed', code: 'TRANSFER_CONFLICT' } },
          { status: 409 },
        );
      }

      return NextResponse.json({ success: true, updated: 1, owner_user_id: ownerUserId });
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
