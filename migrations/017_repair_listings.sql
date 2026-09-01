-- Add Repair as a first-class listing category. Repair-specific service data
-- is deliberately kept out of listing_rentals so property-only fields never
-- leak back into repair registration or listing details.

ALTER TABLE listings DROP CONSTRAINT IF EXISTS listings_category_check;
ALTER TABLE listings ADD CONSTRAINT listings_category_check
  CHECK (category IN ('rental', 'repair', 'business', 'land', 'vehicle', 'lifestyle', 'tutoring'));

CREATE TABLE IF NOT EXISTS listing_repairs (
  listing_id    UUID PRIMARY KEY REFERENCES listings(id) ON DELETE CASCADE,
  service_type  VARCHAR(100),
  tagline       VARCHAR(200),
  contact_phone VARCHAR(20),
  contact_email VARCHAR(255)
);

CREATE INDEX IF NOT EXISTS idx_listing_repairs_service_type
  ON listing_repairs (service_type);

-- Repair listings use the same durations and prices as lifestyle services.
UPDATE ad_packages
SET is_active = false
WHERE category = 'repair';

INSERT INTO ad_packages (name, category, duration_days, price_lkr, is_featured, is_active)
SELECT package.name, package.category, package.duration_days, package.price_lkr, false, true
FROM (VALUES
  ('Repair 1 Month',   'repair',  30,  400::NUMERIC),
  ('Repair 2 Months',  'repair',  60,  600::NUMERIC),
  ('Repair 6 Months',  'repair', 180, 1000::NUMERIC),
  ('Repair 12 Months', 'repair', 365, 1500::NUMERIC)
) AS package(name, category, duration_days, price_lkr)
WHERE NOT EXISTS (
  SELECT 1
  FROM ad_packages existing
  WHERE existing.name = package.name
    AND existing.category = package.category
    AND existing.duration_days = package.duration_days
    AND existing.price_lkr = package.price_lkr
);

UPDATE ad_packages
SET is_active = true
WHERE (name, category, duration_days, price_lkr) IN (
  ('Repair 1 Month',   'repair',  30,  400),
  ('Repair 2 Months',  'repair',  60,  600),
  ('Repair 6 Months',  'repair', 180, 1000),
  ('Repair 12 Months', 'repair', 365, 1500)
);

-- Preserve the ownership-transfer behavior introduced in migration 015 while
-- exposing Repair's dedicated category row to list and detail consumers.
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
  END AS category_data
FROM listings l
LEFT JOIN profiles p ON p.id = l.user_id
LEFT JOIN users u ON u.id = l.user_id;

CREATE OR REPLACE FUNCTION get_listing_details(p_id UUID)
RETURNS JSON AS $$
DECLARE result JSON;
BEGIN
  SELECT row_to_json(t) INTO result FROM (
    SELECT
      l.*,
      p.name AS host_name,
      COALESCE(p.phone, l.contact_phone) AS host_phone,
      p.avatar_url AS host_avatar,
      p.bio AS host_bio,
      p.joined_date AS host_joined,
      u.email AS host_email,
      COALESCE(
        (SELECT json_agg(li.url ORDER BY li.sort_order)
         FROM listing_images li WHERE li.listing_id = l.id),
        '[]'::json
      ) AS images,
      COALESCE(
        (SELECT json_agg(json_build_object(
          'id', r.id, 'rating', r.rating, 'comment', r.comment,
          'reviewer_name', rp.name, 'reviewer_avatar', rp.avatar_url,
          'created_at', r.created_at
        ) ORDER BY r.created_at DESC)
         FROM reviews r
         LEFT JOIN profiles rp ON rp.id = r.reviewer_id
         WHERE r.listing_id = l.id),
        '[]'::json
      ) AS reviews,
      COALESCE((SELECT AVG(r.rating)::NUMERIC(3,2) FROM reviews r WHERE r.listing_id = l.id), 0) AS avg_rating,
      (SELECT COUNT(*) FROM reviews r WHERE r.listing_id = l.id) AS review_count,
      CASE l.category
        WHEN 'rental'    THEN (SELECT row_to_json(x.*) FROM listing_rentals x WHERE x.listing_id = l.id)
        WHEN 'repair'    THEN (SELECT row_to_json(x.*) FROM listing_repairs x WHERE x.listing_id = l.id)
        WHEN 'land'      THEN (SELECT row_to_json(x.*) FROM listing_lands x WHERE x.listing_id = l.id)
        WHEN 'vehicle'   THEN (SELECT row_to_json(x.*) FROM listing_vehicles x WHERE x.listing_id = l.id)
        WHEN 'business'  THEN (SELECT row_to_json(x.*) FROM listing_businesses x WHERE x.listing_id = l.id)
        WHEN 'lifestyle' THEN (SELECT row_to_json(x.*) FROM listing_lifestyle x WHERE x.listing_id = l.id)
        WHEN 'tutoring'  THEN (SELECT row_to_json(x.*) FROM listing_tutoring x WHERE x.listing_id = l.id)
      END AS category_data
    FROM listings l
    LEFT JOIN profiles p ON p.id = l.user_id
    LEFT JOIN users u ON u.id = l.user_id
    WHERE l.id = p_id
  ) t;
  RETURN result;
END;
$$ LANGUAGE plpgsql STABLE;
