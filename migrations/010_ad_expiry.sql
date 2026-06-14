-- Add expiry support to sponsored ads
-- Ads that reach their expires_at date are automatically deleted by the cron job

ALTER TABLE sponsored_ads
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_sponsored_ads_expires_at
  ON sponsored_ads (expires_at)
  WHERE status = 'active' AND expires_at IS NOT NULL;
