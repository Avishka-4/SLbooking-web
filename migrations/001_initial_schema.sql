-- SLbooking Initial Schema
-- Run with: psql $DATABASE_URL -f migrations/001_initial_schema.sql

-- ============================================================
-- Extensions
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- Users & Auth
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role          VARCHAR(10) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  is_verified   BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  phone       VARCHAR(20),
  location    VARCHAR(100),
  bio         TEXT,
  avatar_url  TEXT,
  joined_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens (user_id);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at    TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Listings
-- ============================================================
CREATE TABLE IF NOT EXISTS listings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category    VARCHAR(20) NOT NULL CHECK (category IN ('rental','business','land','vehicle','lifestyle','tutoring')),
  title       VARCHAR(200) NOT NULL,
  description TEXT,
  price       NUMERIC(12,2),
  price_unit  VARCHAR(30),
  district    VARCHAR(50) NOT NULL,
  province    VARCHAR(50) NOT NULL,
  address     TEXT,
  status      VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('active','expired','draft','suspended')),
  is_featured BOOLEAN NOT NULL DEFAULT false,
  expires_at  TIMESTAMPTZ,
  view_count  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_listings_category_district ON listings (category, district, status);
CREATE INDEX IF NOT EXISTS idx_listings_user       ON listings (user_id);
CREATE INDEX IF NOT EXISTS idx_listings_expires_at ON listings (expires_at) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_listings_fts        ON listings USING gin(
  to_tsvector('english', title || ' ' || COALESCE(description, ''))
);

CREATE TABLE IF NOT EXISTS listing_images (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  url        TEXT NOT NULL,
  sort_order SMALLINT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_listing_images ON listing_images (listing_id, sort_order);

-- Category-specific tables
CREATE TABLE IF NOT EXISTS listing_rentals (
  listing_id    UUID PRIMARY KEY REFERENCES listings(id) ON DELETE CASCADE,
  property_type VARCHAR(50),
  bedrooms      SMALLINT,
  bathrooms     SMALLINT,
  area_sqft     NUMERIC(10,2),
  furnished     BOOLEAN,
  parking       BOOLEAN
);

CREATE TABLE IF NOT EXISTS listing_lands (
  listing_id   UUID PRIMARY KEY REFERENCES listings(id) ON DELETE CASCADE,
  land_type    VARCHAR(50),
  area_perches NUMERIC(10,2),
  road_access  BOOLEAN,
  deed_type    VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS listing_vehicles (
  listing_id    UUID PRIMARY KEY REFERENCES listings(id) ON DELETE CASCADE,
  vehicle_type  VARCHAR(50),
  make          VARCHAR(50),
  model         VARCHAR(50),
  year          SMALLINT,
  mileage_km    INTEGER,
  fuel_type     VARCHAR(20),
  transmission  VARCHAR(20),
  condition     VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS listing_businesses (
  listing_id      UUID PRIMARY KEY REFERENCES listings(id) ON DELETE CASCADE,
  business_type   VARCHAR(50),
  industry        VARCHAR(100),
  employees       SMALLINT,
  annual_revenue  NUMERIC(15,2),
  established_year SMALLINT
);

CREATE TABLE IF NOT EXISTS listing_lifestyle (
  listing_id   UUID PRIMARY KEY REFERENCES listings(id) ON DELETE CASCADE,
  service_type VARCHAR(100),
  availability JSONB
);

CREATE TABLE IF NOT EXISTS listing_tutoring (
  listing_id UUID PRIMARY KEY REFERENCES listings(id) ON DELETE CASCADE,
  subject    VARCHAR(100),
  level      VARCHAR(50),
  mode       VARCHAR(20) CHECK (mode IN ('online','in-person','both')),
  languages  TEXT[]
);

-- ============================================================
-- Reviews
-- ============================================================
CREATE TABLE IF NOT EXISTS reviews (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id  UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  reviewer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  payment_ref VARCHAR(100),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_listing ON reviews (listing_id);

-- ============================================================
-- Messaging
-- ============================================================
CREATE TABLE IF NOT EXISTS conversations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id      UUID REFERENCES listings(id) ON DELETE SET NULL,
  participant_a   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  participant_b   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_message_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_conversations_participants ON conversations (participant_a, participant_b);

CREATE TABLE IF NOT EXISTS messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id       UUID REFERENCES users(id) ON DELETE SET NULL,
  body            TEXT NOT NULL,
  attachment_url  TEXT,
  read_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages (conversation_id, created_at DESC);

-- ============================================================
-- Payments & Ads
-- ============================================================
CREATE TABLE IF NOT EXISTS ad_packages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         VARCHAR(100) NOT NULL,
  category     VARCHAR(50),
  duration_days INTEGER NOT NULL,
  price_lkr    NUMERIC(10,2) NOT NULL,
  is_featured  BOOLEAN NOT NULL DEFAULT false,
  is_active    BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS payments (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID REFERENCES users(id) ON DELETE SET NULL,
  listing_id     UUID REFERENCES listings(id) ON DELETE SET NULL,
  package_id     UUID REFERENCES ad_packages(id) ON DELETE SET NULL,
  amount_lkr     NUMERIC(10,2) NOT NULL,
  payment_method VARCHAR(50),
  payment_ref    VARCHAR(100) UNIQUE,
  status         VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','completed','failed','refunded')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_ref ON payments (payment_ref) WHERE payment_ref IS NOT NULL;

-- ============================================================
-- Subscriptions
-- ============================================================
CREATE TABLE IF NOT EXISTS tutoring_subscriptions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES listings(id) ON DELETE SET NULL,
  plan       VARCHAR(20) NOT NULL CHECK (plan IN ('6-month','1-year')),
  starts_at  TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  payment_id UUID REFERENCES payments(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Likes
-- ============================================================
CREATE TABLE IF NOT EXISTS liked_listings (
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, listing_id)
);

-- ============================================================
-- Triggers — auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_users_updated_at') THEN
    CREATE TRIGGER trg_users_updated_at
      BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_profiles_updated_at') THEN
    CREATE TRIGGER trg_profiles_updated_at
      BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_listings_updated_at') THEN
    CREATE TRIGGER trg_listings_updated_at
      BEFORE UPDATE ON listings FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;
END $$;
