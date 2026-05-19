import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';

const CATEGORY_JOIN: Record<string, string> = {
  rental:    'LEFT JOIN listing_rentals    x ON x.listing_id = l.id',
  land:      'LEFT JOIN listing_lands      x ON x.listing_id = l.id',
  vehicle:   'LEFT JOIN listing_vehicles   x ON x.listing_id = l.id',
  business:  'LEFT JOIN listing_businesses x ON x.listing_id = l.id',
  lifestyle: 'LEFT JOIN listing_lifestyle  x ON x.listing_id = l.id',
  tutoring:  'LEFT JOIN listing_tutoring   x ON x.listing_id = l.id',
};

// GET /api/listings/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const { rows } = await db.query(
      `SELECT
         l.*,
         p.name AS host_name, p.phone AS host_phone, p.avatar_url AS host_avatar,
         p.bio AS host_bio, p.joined_date AS host_joined,
         COALESCE(
           (SELECT json_agg(li.url ORDER BY li.sort_order) FROM listing_images li WHERE li.listing_id = l.id),
           '[]'
         ) AS images,
         COALESCE(
           (SELECT json_agg(json_build_object(
             'id', r.id, 'rating', r.rating, 'comment', r.comment,
             'reviewer_name', rp.name, 'reviewer_avatar', rp.avatar_url, 'created_at', r.created_at
           ) ORDER BY r.created_at DESC) FROM reviews r LEFT JOIN profiles rp ON rp.id = r.reviewer_id WHERE r.listing_id = l.id),
           '[]'
         ) AS reviews,
         COALESCE(
           (SELECT AVG(r.rating)::NUMERIC(3,2) FROM reviews r WHERE r.listing_id = l.id), 0
         ) AS avg_rating,
         (SELECT COUNT(*) FROM reviews r WHERE r.listing_id = l.id) AS review_count,
         row_to_json(x.*) AS category_data
       FROM listings l
       JOIN profiles p ON p.id = l.user_id
       LEFT JOIN listing_rentals    x ON x.listing_id = l.id AND l.category = 'rental'
       LEFT JOIN listing_lands      lnd ON lnd.listing_id = l.id AND l.category = 'land'
       LEFT JOIN listing_vehicles   v ON v.listing_id = l.id AND l.category = 'vehicle'
       LEFT JOIN listing_businesses b ON b.listing_id = l.id AND l.category = 'business'
       LEFT JOIN listing_lifestyle  ls ON ls.listing_id = l.id AND l.category = 'lifestyle'
       LEFT JOIN listing_tutoring   t ON t.listing_id = l.id AND l.category = 'tutoring'
       WHERE l.id = $1`,
      [params.id],
    );

    if (!rows.length) {
      return NextResponse.json({ error: { message: 'Listing not found' } }, { status: 404 });
    }

    // Increment view count (non-blocking)
    db.query('UPDATE listings SET view_count = view_count + 1 WHERE id = $1', [params.id]).catch(() => {});

    return NextResponse.json(rows[0]);
  } catch (err) {
    console.error('[GET /api/listings/[id]]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch listing' } }, { status: 500 });
  }
}

// PATCH /api/listings/[id]
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { rows: [existing] } = await db.query(
      'SELECT id, user_id, category FROM listings WHERE id = $1',
      [params.id],
    );
    if (!existing) return NextResponse.json({ error: { message: 'Not found' } }, { status: 404 });
    if (existing.user_id !== auth.sub && auth.role !== 'admin') return forbidden();

    const body = await request.json() as Record<string, unknown>;
    const {
      title, description, price, price_unit, district, province, address, status, is_featured,
      images,
      // category-specific
      property_type, bedrooms, bathrooms, area_sqft, furnished, parking,
      land_type, area_perches, road_access, deed_type,
      vehicle_type, make, model, year, mileage_km, fuel_type, transmission, condition,
      business_type, industry, employees, annual_revenue, established_year,
      service_type, availability,
      subject, level, mode, languages,
    } = body as Record<string, unknown>;

    const sets: string[] = [];
    const vals: unknown[] = [];
    let idx = 1;
    const addField = (col: string, val: unknown) => {
      if (val !== undefined) { sets.push(`${col} = $${idx++}`); vals.push(val); }
    };
    addField('title', title); addField('description', description);
    addField('price', price); addField('price_unit', price_unit);
    addField('district', district); addField('province', province);
    addField('address', address); addField('status', status);
    addField('is_featured', is_featured);

    const client = await db.connect();
    try {
      await client.query('BEGIN');

      if (sets.length) {
        vals.push(params.id);
        await client.query(`UPDATE listings SET ${sets.join(', ')} WHERE id = $${idx}`, vals);
      }

      const cat = existing.category as string;
      if (cat === 'rental') {
        await client.query(
          `UPDATE listing_rentals SET property_type=COALESCE($2,property_type), bedrooms=COALESCE($3,bedrooms),
           bathrooms=COALESCE($4,bathrooms), area_sqft=COALESCE($5,area_sqft),
           furnished=COALESCE($6,furnished), parking=COALESCE($7,parking) WHERE listing_id=$1`,
          [params.id, property_type??null, bedrooms??null, bathrooms??null, area_sqft??null, furnished??null, parking??null],
        );
      } else if (cat === 'land') {
        await client.query(
          `UPDATE listing_lands SET land_type=COALESCE($2,land_type), area_perches=COALESCE($3,area_perches),
           road_access=COALESCE($4,road_access), deed_type=COALESCE($5,deed_type) WHERE listing_id=$1`,
          [params.id, land_type??null, area_perches??null, road_access??null, deed_type??null],
        );
      } else if (cat === 'vehicle') {
        await client.query(
          `UPDATE listing_vehicles SET vehicle_type=COALESCE($2,vehicle_type), make=COALESCE($3,make),
           model=COALESCE($4,model), year=COALESCE($5,year), mileage_km=COALESCE($6,mileage_km),
           fuel_type=COALESCE($7,fuel_type), transmission=COALESCE($8,transmission), condition=COALESCE($9,condition) WHERE listing_id=$1`,
          [params.id, vehicle_type??null, make??null, model??null, year??null, mileage_km??null, fuel_type??null, transmission??null, condition??null],
        );
      } else if (cat === 'business') {
        await client.query(
          `UPDATE listing_businesses SET business_type=COALESCE($2,business_type), industry=COALESCE($3,industry),
           employees=COALESCE($4,employees), annual_revenue=COALESCE($5,annual_revenue),
           established_year=COALESCE($6,established_year) WHERE listing_id=$1`,
          [params.id, business_type??null, industry??null, employees??null, annual_revenue??null, established_year??null],
        );
      } else if (cat === 'lifestyle') {
        await client.query(
          `UPDATE listing_lifestyle SET service_type=COALESCE($2,service_type),
           availability=COALESCE($3,availability) WHERE listing_id=$1`,
          [params.id, service_type??null, availability ? JSON.stringify(availability) : null],
        );
      } else if (cat === 'tutoring') {
        await client.query(
          `UPDATE listing_tutoring SET subject=COALESCE($2,subject), level=COALESCE($3,level),
           mode=COALESCE($4,mode), languages=COALESCE($5,languages) WHERE listing_id=$1`,
          [params.id, subject??null, level??null, mode??null, languages??null],
        );
      }

      if (Array.isArray(images)) {
        await client.query('DELETE FROM listing_images WHERE listing_id = $1', [params.id]);
        for (let i = 0; i < images.length; i++) {
          await client.query(
            'INSERT INTO listing_images (listing_id, url, sort_order) VALUES ($1,$2,$3)',
            [params.id, images[i], i],
          );
        }
      }

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    const { rows: [updated] } = await db.query('SELECT * FROM listings WHERE id = $1', [params.id]);
    return NextResponse.json(updated);
  } catch (err) {
    console.error('[PATCH /api/listings/[id]]', err);
    return NextResponse.json({ error: { message: 'Failed to update listing' } }, { status: 500 });
  }
}

// DELETE /api/listings/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { rows: [existing] } = await db.query(
      'SELECT id, user_id FROM listings WHERE id = $1',
      [params.id],
    );
    if (!existing) return NextResponse.json({ error: { message: 'Not found' } }, { status: 404 });
    if (existing.user_id !== auth.sub && auth.role !== 'admin') return forbidden();

    await db.query('DELETE FROM listings WHERE id = $1', [params.id]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[DELETE /api/listings/[id]]', err);
    return NextResponse.json({ error: { message: 'Failed to delete listing' } }, { status: 500 });
  }
}
