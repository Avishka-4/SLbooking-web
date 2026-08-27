-- Admin-managed listings for customers without user accounts.
-- These listings use a phone number only, bypass payment, and are approved by an admin.

ALTER TABLE listings
  ALTER COLUMN user_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS contact_phone VARCHAR(20),
  ADD COLUMN IF NOT EXISTS created_by_admin BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE listings DROP CONSTRAINT IF EXISTS listings_owner_or_admin_contact_check;
ALTER TABLE listings ADD CONSTRAINT listings_owner_or_admin_contact_check
  CHECK (
    (created_by_admin = false AND user_id IS NOT NULL)
    OR
    (created_by_admin = true AND contact_phone IS NOT NULL AND btrim(contact_phone) <> '')
  );

CREATE INDEX IF NOT EXISTS idx_listings_created_by_admin
  ON listings (created_by_admin, created_at DESC);

-- Retain historical payments/packages, but do not offer the retired sections.
UPDATE ad_packages
SET is_active = false
WHERE category IN ('vehicle', 'tutoring');

-- Keep the existing view columns in their original order and append the new
-- admin-managed fields so CREATE OR REPLACE remains safe for dependent queries.
CREATE OR REPLACE VIEW listings_with_stats AS
SELECT
  l.id, l.user_id, l.category, l.title, l.description,
  l.price, l.price_unit, l.district, l.province, l.address,
  l.status, l.is_featured, l.expires_at, l.view_count,
  l.created_at, l.updated_at,
  p.name AS host_name,
  COALESCE(p.phone, l.contact_phone)::VARCHAR(20) AS host_phone,
  p.avatar_url AS host_avatar,
  CASE WHEN l.created_by_admin THEN NULL ELSE u.email END::VARCHAR(255) AS host_email,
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
        WHEN 'land'      THEN (SELECT row_to_json(x.*) FROM listing_lands x WHERE x.listing_id = l.id)
        WHEN 'vehicle'   THEN (SELECT row_to_json(x.*) FROM listing_vehicles x WHERE x.listing_id = l.id)
        WHEN 'business'  THEN (SELECT row_to_json(x.*) FROM listing_businesses x WHERE x.listing_id = l.id)
        WHEN 'lifestyle' THEN (SELECT row_to_json(x.*) FROM listing_lifestyle x WHERE x.listing_id = l.id)
        WHEN 'tutoring'  THEN (SELECT row_to_json(x.*) FROM listing_tutoring x WHERE x.listing_id = l.id)
      END AS category_data
    FROM listings l
    LEFT JOIN profiles p ON p.id = l.user_id
    WHERE l.id = p_id
  ) t;
  RETURN result;
END;
$$ LANGUAGE plpgsql STABLE;
