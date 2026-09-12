-- Apply after 017_repair_listings.sql, before deploying the listing forms.
BEGIN;

-- Existing listings remain readable; the creation APIs require new pins.
ALTER TABLE listings ADD COLUMN IF NOT EXISTS google_maps_url TEXT;

-- Append the column to preserve existing view column order and dependencies.
CREATE OR REPLACE VIEW listings_with_stats AS
SELECT
  l.id, l.user_id, l.category, l.title, l.description,
  l.price, l.price_unit, l.district, l.province, l.address,
  l.status, l.is_featured, l.expires_at, l.view_count,
  l.created_at, l.updated_at,
  p.name AS host_name,
  COALESCE(p.phone, l.contact_phone)::VARCHAR(20) AS host_phone,
  p.avatar_url AS host_avatar,
  CASE WHEN l.user_id IS NULL THEN NULL ELSE u.email END::VARCHAR(255) AS host_email,
  COALESCE(
    (SELECT json_agg(li.url ORDER BY li.sort_order)
     FROM listing_images li WHERE li.listing_id = l.id),
    '[]'::json
  ) AS images,
  COALESCE(
    (SELECT AVG(r.rating)::NUMERIC(3,2) FROM reviews r WHERE r.listing_id = l.id),
    0
  ) AS avg_rating,
  (SELECT COUNT(*) FROM reviews r WHERE r.listing_id = l.id)::INTEGER AS review_count,
  l.created_by_admin,
  l.contact_phone,
  CASE l.category
    WHEN 'rental'    THEN (SELECT row_to_json(x.*) FROM listing_rentals x WHERE x.listing_id = l.id)
    WHEN 'repair'    THEN (SELECT row_to_json(x.*) FROM listing_repairs x WHERE x.listing_id = l.id)
    WHEN 'land'      THEN (SELECT row_to_json(x.*) FROM listing_lands x WHERE x.listing_id = l.id)
    WHEN 'vehicle'   THEN (SELECT row_to_json(x.*) FROM listing_vehicles x WHERE x.listing_id = l.id)
    WHEN 'business'  THEN (SELECT row_to_json(x.*) FROM listing_businesses x WHERE x.listing_id = l.id)
    WHEN 'lifestyle' THEN (SELECT row_to_json(x.*) FROM listing_lifestyle x WHERE x.listing_id = l.id)
    WHEN 'tutoring'  THEN (SELECT row_to_json(x.*) FROM listing_tutoring x WHERE x.listing_id = l.id)
  END AS category_data,
  l.google_maps_url
FROM listings l
LEFT JOIN profiles p ON p.id = l.user_id
LEFT JOIN users u ON u.id = l.user_id;

-- get_listing_details already selects l.*, so it includes the new column.
NOTIFY pgrst, 'reload schema';
COMMIT;
