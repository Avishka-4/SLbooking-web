-- ============================================================
-- Migration 008: pg_trgm fuzzy search + autocomplete
-- Run in: Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. Enable pg_trgm (safe to run multiple times)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 2. GIN trigram index on title for fast fuzzy matching
CREATE INDEX IF NOT EXISTS idx_listings_title_trgm
  ON listings USING GIN (title gin_trgm_ops);

-- 3. Replace search_listings_fts with combined FTS + trigram version
--    Same signature → no application code changes needed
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
    GREATEST(
      ts_rank(
        to_tsvector('english', l.title || ' ' || COALESCE(l.description, '')),
        plainto_tsquery('english', p_query)
      ),
      similarity(l.title, p_query)
    )::REAL AS rank,
    (SELECT li.url FROM listing_images li
     WHERE li.listing_id = l.id ORDER BY li.sort_order LIMIT 1)::TEXT AS image
  FROM listings l
  WHERE
    l.status = 'active'
    AND (p_category IS NULL OR l.category = p_category)
    AND (p_district IS NULL OR l.district = p_district)
    AND (
      to_tsvector('english', l.title || ' ' || COALESCE(l.description, ''))
        @@ plainto_tsquery('english', p_query)
      OR similarity(l.title, p_query) > 0.15
    )
  ORDER BY rank DESC, l.created_at DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- 4. Autocomplete: prefix-first ordering, trigram-boosted for typos
CREATE OR REPLACE FUNCTION autocomplete_listings(
  p_query    TEXT,
  p_category TEXT DEFAULT NULL,
  p_limit    INT  DEFAULT 5
)
RETURNS TABLE (
  id         UUID,
  title      VARCHAR,
  category   VARCHAR,
  district   VARCHAR,
  price      NUMERIC,
  price_unit VARCHAR
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    l.id, l.title, l.category, l.district, l.price, l.price_unit
  FROM listings l
  WHERE
    l.status = 'active'
    AND (p_category IS NULL OR l.category = p_category)
    AND (
      l.title ILIKE p_query || '%'
      OR similarity(l.title, p_query) > 0.2
    )
  ORDER BY
    (l.title ILIKE p_query || '%') DESC,
    similarity(l.title, p_query) DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;
