-- Migration 004: Views and functions required for Supabase JS client
-- Run this in Supabase SQL Editor after migrations 001-003

-- ============================================================
-- View: listings_with_stats
-- Used by: GET /api/listings, GET /api/admin/listings
-- ============================================================
CREATE OR REPLACE VIEW listings_with_stats AS
SELECT
  l.id, l.user_id, l.category, l.title, l.description,
  l.price, l.price_unit, l.district, l.province, l.address,
  l.status, l.is_featured, l.expires_at, l.view_count,
  l.created_at, l.updated_at,
  p.name  AS host_name,
  p.phone AS host_phone,
  p.avatar_url AS host_avatar,
  u.email AS host_email,
  COALESCE(
    (SELECT json_agg(li.url ORDER BY li.sort_order)
     FROM listing_images li WHERE li.listing_id = l.id),
    '[]'::json
  ) AS images,
  COALESCE(
    (SELECT AVG(r.rating)::NUMERIC(3,2) FROM reviews r WHERE r.listing_id = l.id),
    0
  ) AS avg_rating,
  (SELECT COUNT(*) FROM reviews r WHERE r.listing_id = l.id)::INTEGER AS review_count
FROM listings l
JOIN profiles p ON p.id = l.user_id
JOIN users    u ON u.id = l.user_id;

-- ============================================================
-- Function: get_listing_details
-- Used by: GET /api/listings/[id]
-- ============================================================
CREATE OR REPLACE FUNCTION get_listing_details(p_id UUID)
RETURNS JSON AS $$
DECLARE result JSON;
BEGIN
  SELECT row_to_json(t) INTO result FROM (
    SELECT
      l.*,
      p.name AS host_name, p.phone AS host_phone,
      p.avatar_url AS host_avatar, p.bio AS host_bio,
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
        WHEN 'rental'    THEN (SELECT row_to_json(x.*) FROM listing_rentals    x WHERE x.listing_id = l.id)
        WHEN 'land'      THEN (SELECT row_to_json(x.*) FROM listing_lands      x WHERE x.listing_id = l.id)
        WHEN 'vehicle'   THEN (SELECT row_to_json(x.*) FROM listing_vehicles   x WHERE x.listing_id = l.id)
        WHEN 'business'  THEN (SELECT row_to_json(x.*) FROM listing_businesses x WHERE x.listing_id = l.id)
        WHEN 'lifestyle' THEN (SELECT row_to_json(x.*) FROM listing_lifestyle  x WHERE x.listing_id = l.id)
        WHEN 'tutoring'  THEN (SELECT row_to_json(x.*) FROM listing_tutoring   x WHERE x.listing_id = l.id)
      END AS category_data
    FROM listings l
    JOIN profiles p ON p.id = l.user_id
    WHERE l.id = p_id
  ) t;
  RETURN result;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================
-- Function: get_conversations
-- Used by: GET /api/conversations
-- ============================================================
CREATE OR REPLACE FUNCTION get_conversations(p_user_id UUID)
RETURNS TABLE (
  id               UUID,
  listing_id       UUID,
  created_at       TIMESTAMPTZ,
  last_message_at  TIMESTAMPTZ,
  listing_title    TEXT,
  listing_category TEXT,
  other_user_id    UUID,
  other_user_name  TEXT,
  other_user_avatar TEXT,
  last_message     TEXT,
  unread_count     BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    c.id,
    c.listing_id,
    c.created_at,
    c.last_message_at,
    l.title::TEXT,
    l.category::TEXT,
    CASE WHEN c.participant_a = p_user_id THEN c.participant_b ELSE c.participant_a END,
    op.name::TEXT,
    op.avatar_url::TEXT,
    (SELECT m.body FROM messages m
     WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1)::TEXT,
    (SELECT COUNT(*) FROM messages m
     WHERE m.conversation_id = c.id AND m.sender_id != p_user_id AND m.read_at IS NULL)
  FROM conversations c
  JOIN profiles op ON op.id =
    CASE WHEN c.participant_a = p_user_id THEN c.participant_b ELSE c.participant_a END
  LEFT JOIN listings l ON l.id = c.listing_id
  WHERE c.participant_a = p_user_id OR c.participant_b = p_user_id
  ORDER BY COALESCE(c.last_message_at, c.created_at) DESC;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================
-- Function: get_liked_listings
-- Used by: GET /api/likes
-- ============================================================
CREATE OR REPLACE FUNCTION get_liked_listings(p_user_id UUID)
RETURNS TABLE (
  listing_id   UUID,
  liked_at     TIMESTAMPTZ,
  title        VARCHAR,
  category     VARCHAR,
  district     VARCHAR,
  price        NUMERIC,
  price_unit   VARCHAR,
  status       VARCHAR,
  image        TEXT,
  avg_rating   NUMERIC,
  review_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ll.listing_id,
    ll.created_at,
    l.title, l.category, l.district, l.price, l.price_unit, l.status,
    (SELECT li.url FROM listing_images li
     WHERE li.listing_id = l.id ORDER BY li.sort_order LIMIT 1)::TEXT,
    COALESCE((SELECT AVG(r.rating)::NUMERIC(3,2) FROM reviews r WHERE r.listing_id = l.id), 0),
    (SELECT COUNT(*) FROM reviews r WHERE r.listing_id = l.id)
  FROM liked_listings ll
  JOIN listings l ON l.id = ll.listing_id
  WHERE ll.user_id = p_user_id
  ORDER BY ll.created_at DESC;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================
-- Function: get_admin_stats
-- Used by: GET /api/admin/stats
-- ============================================================
CREATE OR REPLACE FUNCTION get_admin_stats()
RETURNS JSON AS $$
BEGIN
  RETURN json_build_object(
    'total_users',        (SELECT COUNT(*) FROM users),
    'total_listings',     (SELECT COUNT(*) FROM listings),
    'active_listings',    (SELECT COUNT(*) FROM listings WHERE status = 'active'),
    'total_revenue_lkr',  (SELECT COALESCE(SUM(amount_lkr), 0) FROM payments WHERE status = 'completed'),
    'category_breakdown', (
      SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)
      FROM (SELECT category, COUNT(*) AS count,
                   COUNT(*) FILTER (WHERE status = 'active') AS active
            FROM listings GROUP BY category) t
    ),
    'district_breakdown', (
      SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)
      FROM (SELECT district, COUNT(*) AS count
            FROM listings WHERE status = 'active'
            GROUP BY district ORDER BY count DESC LIMIT 10) t
    ),
    'revenue_by_month', (
      SELECT COALESCE(json_agg(row_to_json(t) ORDER BY t.month ASC), '[]'::json)
      FROM (SELECT TO_CHAR(created_at, 'YYYY-MM') AS month, SUM(amount_lkr) AS revenue
            FROM payments WHERE status = 'completed'
            GROUP BY month ORDER BY month DESC LIMIT 12) t
    ),
    'recent_activity', (
      SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)
      FROM (SELECT 'user'    AS type, u.email AS label, u.created_at AS at FROM users u
            UNION ALL
            SELECT 'listing', l.title, l.created_at FROM listings l
            ORDER BY at DESC LIMIT 20) t
    )
  );
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================
-- Function: get_admin_users
-- Used by: GET /api/admin/users
-- ============================================================
CREATE OR REPLACE FUNCTION get_admin_users(
  p_q      TEXT    DEFAULT NULL,
  p_limit  INT     DEFAULT 20,
  p_offset INT     DEFAULT 0
)
RETURNS TABLE (
  id            UUID,
  email         VARCHAR,
  role          VARCHAR,
  is_verified   BOOLEAN,
  created_at    TIMESTAMPTZ,
  name          VARCHAR,
  phone         VARCHAR,
  location      VARCHAR,
  avatar_url    TEXT,
  listing_count BIGINT,
  total         BIGINT
) AS $$
BEGIN
  RETURN QUERY
  WITH filtered AS (
    SELECT
      u.id, u.email, u.role, u.is_verified, u.created_at,
      p.name, p.phone, p.location, p.avatar_url,
      (SELECT COUNT(*) FROM listings l WHERE l.user_id = u.id) AS listing_count
    FROM users u JOIN profiles p ON p.id = u.id
    WHERE (p_q IS NULL
      OR u.email ILIKE '%' || p_q || '%'
      OR p.name  ILIKE '%' || p_q || '%')
    ORDER BY u.created_at DESC
  )
  SELECT f.*, COUNT(*) OVER () AS total
  FROM filtered f
  LIMIT p_limit OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================
-- Function: search_listings_fts
-- Used by: GET /api/search (PostgreSQL FTS fallback)
-- ============================================================
CREATE OR REPLACE FUNCTION search_listings_fts(
  p_query    TEXT,
  p_category TEXT DEFAULT NULL,
  p_district TEXT DEFAULT NULL,
  p_limit    INT  DEFAULT 20
)
RETURNS TABLE (
  id          UUID,
  category    VARCHAR,
  title       VARCHAR,
  description TEXT,
  price       NUMERIC,
  price_unit  VARCHAR,
  district    VARCHAR,
  status      VARCHAR,
  rank        REAL,
  image       TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    l.id, l.category, l.title, l.description,
    l.price, l.price_unit, l.district, l.status,
    ts_rank(
      to_tsvector('english', l.title || ' ' || COALESCE(l.description, '')),
      plainto_tsquery('english', p_query)
    )::REAL AS rank,
    (SELECT li.url FROM listing_images li
     WHERE li.listing_id = l.id ORDER BY li.sort_order LIMIT 1)::TEXT AS image
  FROM listings l
  WHERE
    to_tsvector('english', l.title || ' ' || COALESCE(l.description, ''))
      @@ plainto_tsquery('english', p_query)
    AND l.status = 'active'
    AND (p_category IS NULL OR l.category = p_category)
    AND (p_district IS NULL OR l.district = p_district)
  ORDER BY rank DESC, l.created_at DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================
-- Function: rotate_refresh_token  (atomic DELETE + RETURN)
-- Used by: tokens.ts verifyAndRotateRefreshToken
-- ============================================================
CREATE OR REPLACE FUNCTION rotate_refresh_token(p_hash TEXT)
RETURNS TABLE (user_id UUID, expires_at TIMESTAMPTZ) AS $$
BEGIN
  RETURN QUERY
  DELETE FROM refresh_tokens
  WHERE token_hash = p_hash
  RETURNING refresh_tokens.user_id, refresh_tokens.expires_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- Function: confirm_reset_password  (atomic transaction)
-- Used by: POST /api/auth/reset-password/confirm
-- ============================================================
CREATE OR REPLACE FUNCTION confirm_reset_password(
  p_user_id      UUID,
  p_token_hash   TEXT,
  p_password_hash TEXT
) RETURNS VOID AS $$
BEGIN
  UPDATE users SET password_hash = p_password_hash WHERE id = p_user_id;
  UPDATE password_reset_tokens SET used_at = NOW() WHERE token_hash = p_token_hash;
  DELETE FROM refresh_tokens WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- Function: confirm_email_verification  (atomic transaction)
-- Used by: POST /api/auth/verify-email/confirm
-- ============================================================
CREATE OR REPLACE FUNCTION confirm_email_verification(
  p_user_id UUID,
  p_token_id UUID
) RETURNS VOID AS $$
BEGIN
  UPDATE users SET is_verified = true WHERE id = p_user_id;
  UPDATE email_verification_tokens SET used_at = NOW() WHERE id = p_token_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- Function: send_message  (atomic transaction)
-- Used by: POST /api/conversations/[id]/messages
-- ============================================================
CREATE OR REPLACE FUNCTION send_message(
  p_conv_id        UUID,
  p_sender_id      UUID,
  p_body           TEXT,
  p_attachment_url TEXT DEFAULT NULL
) RETURNS JSON AS $$
DECLARE v_msg messages%ROWTYPE;
BEGIN
  INSERT INTO messages (conversation_id, sender_id, body, attachment_url)
  VALUES (p_conv_id, p_sender_id, p_body, p_attachment_url)
  RETURNING * INTO v_msg;

  UPDATE conversations SET last_message_at = NOW() WHERE id = p_conv_id;

  RETURN row_to_json(v_msg);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- Function: verify_payment  (atomic transaction)
-- Used by: PATCH /api/admin/payments
-- ============================================================
CREATE OR REPLACE FUNCTION verify_payment(
  p_payment_id UUID,
  p_action     TEXT  -- 'verify' | 'reject'
) RETURNS JSON AS $$
DECLARE
  v_payment  payments%ROWTYPE;
  v_pkg      ad_packages%ROWTYPE;
  v_updated  payments%ROWTYPE;
BEGIN
  SELECT * INTO v_payment FROM payments WHERE id = p_payment_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Payment not found'; END IF;

  IF p_action = 'verify' THEN
    UPDATE payments SET status = 'completed' WHERE id = p_payment_id;

    IF v_payment.listing_id IS NOT NULL AND v_payment.package_id IS NOT NULL THEN
      SELECT * INTO v_pkg FROM ad_packages WHERE id = v_payment.package_id;
      IF FOUND THEN
        UPDATE listings
        SET status      = 'active',
            is_featured = v_pkg.is_featured,
            expires_at  = NOW() + (v_pkg.duration_days || ' days')::INTERVAL
        WHERE id = v_payment.listing_id;
      END IF;
    ELSIF v_payment.listing_id IS NOT NULL THEN
      UPDATE listings
      SET status = 'active', expires_at = NOW() + INTERVAL '30 days'
      WHERE id = v_payment.listing_id;
    END IF;
  ELSE
    UPDATE payments SET status = 'failed' WHERE id = p_payment_id;
  END IF;

  SELECT * INTO v_updated FROM payments WHERE id = p_payment_id;
  RETURN row_to_json(v_updated);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
