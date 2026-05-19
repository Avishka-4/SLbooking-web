import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized } from '@/lib/auth';
import { indexListing } from '@/lib/search';

// GET /api/listings?category=&district=&status=&q=&page=&limit=&user_id=&featured=
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category  = searchParams.get('category');
  const district  = searchParams.get('district');
  const status    = searchParams.get('status') ?? 'active';
  const q         = searchParams.get('q');
  const userId    = searchParams.get('user_id');
  const featured  = searchParams.get('featured');
  const page      = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit     = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10)));
  const offset    = (page - 1) * limit;

  try {
    const conditions: string[] = [];
    const params: (string | number | boolean)[] = [];
    let idx = 1;

    if (category) { conditions.push(`l.category = $${idx++}`); params.push(category); }
    if (district) { conditions.push(`l.district = $${idx++}`); params.push(district); }
    if (status !== 'all') { conditions.push(`l.status = $${idx++}`); params.push(status); }
    if (userId)   { conditions.push(`l.user_id = $${idx++}`); params.push(userId); }
    if (featured === 'true') { conditions.push(`l.is_featured = true`); }
    if (q) {
      conditions.push(`to_tsvector('english', l.title || ' ' || COALESCE(l.description,'')) @@ plainto_tsquery('english', $${idx++})`);
      params.push(q);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await db.query<{ total: string }>(
      `SELECT COUNT(*) AS total FROM listings l ${where}`,
      params,
    );
    const total = parseInt(countRes.rows[0]?.total ?? '0', 10);

    params.push(limit, offset);
    const { rows } = await db.query(
      `SELECT
         l.id, l.user_id, l.category, l.title, l.description, l.price, l.price_unit,
         l.district, l.province, l.address, l.status, l.is_featured, l.expires_at,
         l.view_count, l.created_at, l.updated_at,
         p.name AS host_name, p.phone AS host_phone, p.avatar_url AS host_avatar,
         COALESCE(
           (SELECT json_agg(li.url ORDER BY li.sort_order) FROM listing_images li WHERE li.listing_id = l.id),
           '[]'
         ) AS images,
         COALESCE(
           (SELECT AVG(r.rating)::NUMERIC(3,2) FROM reviews r WHERE r.listing_id = l.id),
           0
         ) AS avg_rating,
         (SELECT COUNT(*) FROM reviews r WHERE r.listing_id = l.id) AS review_count
       FROM listings l
       JOIN profiles p ON p.id = l.user_id
       ${where}
       ORDER BY l.is_featured DESC, l.created_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      params,
    );

    return NextResponse.json({
      data: rows,
      meta: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('[GET /api/listings]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch listings' } }, { status: 500 });
  }
}

// POST /api/listings
export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const body = await request.json() as Record<string, unknown>;
    const {
      category, title, description, price, price_unit,
      district, province, address,
      images = [],
      // category-specific fields
      property_type, bedrooms, bathrooms, area_sqft, furnished, parking,
      land_type, area_perches, road_access, deed_type,
      vehicle_type, make, model, year, mileage_km, fuel_type, transmission, condition,
      business_type, industry, employees, annual_revenue, established_year,
      service_type, availability,
      subject, level, mode, languages,
    } = body as Record<string, unknown>;

    if (!category || !title || !district) {
      return NextResponse.json(
        { error: { message: 'category, title and district are required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const client = await db.connect();
    try {
      await client.query('BEGIN');

      const { rows: [listing] } = await client.query(
        `INSERT INTO listings (user_id, category, title, description, price, price_unit, district, province, address, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'active')
         RETURNING *`,
        [auth.sub, category, title, description ?? null, price ?? null, price_unit ?? null,
         district, province ?? '', address ?? null],
      );

      // Insert category-specific data
      if (category === 'rental') {
        await client.query(
          `INSERT INTO listing_rentals (listing_id, property_type, bedrooms, bathrooms, area_sqft, furnished, parking)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [listing.id, property_type ?? null, bedrooms ?? null, bathrooms ?? null,
           area_sqft ?? null, furnished ?? null, parking ?? null],
        );
      } else if (category === 'land') {
        await client.query(
          `INSERT INTO listing_lands (listing_id, land_type, area_perches, road_access, deed_type)
           VALUES ($1,$2,$3,$4,$5)`,
          [listing.id, land_type ?? null, area_perches ?? null, road_access ?? null, deed_type ?? null],
        );
      } else if (category === 'vehicle') {
        await client.query(
          `INSERT INTO listing_vehicles (listing_id, vehicle_type, make, model, year, mileage_km, fuel_type, transmission, condition)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [listing.id, vehicle_type ?? null, make ?? null, model ?? null, year ?? null,
           mileage_km ?? null, fuel_type ?? null, transmission ?? null, condition ?? null],
        );
      } else if (category === 'business') {
        await client.query(
          `INSERT INTO listing_businesses (listing_id, business_type, industry, employees, annual_revenue, established_year)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [listing.id, business_type ?? null, industry ?? null, employees ?? null,
           annual_revenue ?? null, established_year ?? null],
        );
      } else if (category === 'lifestyle') {
        await client.query(
          `INSERT INTO listing_lifestyle (listing_id, service_type, availability)
           VALUES ($1,$2,$3)`,
          [listing.id, service_type ?? null, availability ? JSON.stringify(availability) : null],
        );
      } else if (category === 'tutoring') {
        await client.query(
          `INSERT INTO listing_tutoring (listing_id, subject, level, mode, languages)
           VALUES ($1,$2,$3,$4,$5)`,
          [listing.id, subject ?? null, level ?? null, mode ?? null, languages ?? null],
        );
      }

      // Insert images
      if (Array.isArray(images) && images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          await client.query(
            `INSERT INTO listing_images (listing_id, url, sort_order) VALUES ($1,$2,$3)`,
            [listing.id, images[i], i],
          );
        }
      }

      await client.query('COMMIT');

      // Index in Meilisearch (non-blocking)
      indexListing({ id: listing.id, title: listing.title, description: listing.description,
        category: listing.category, district: listing.district }).catch(() => {});

      return NextResponse.json(listing, { status: 201 });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('[POST /api/listings]', err);
    return NextResponse.json({ error: { message: 'Failed to create listing' } }, { status: 500 });
  }
}
