-- Create sponsored_ads table (run this if the table doesn't exist yet)
CREATE TABLE IF NOT EXISTS sponsored_ads (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID REFERENCES users(id) ON DELETE SET NULL,
  headline         VARCHAR(200) NOT NULL,
  description      TEXT,
  image_url        TEXT,
  cta_text         VARCHAR(100),
  advertiser_name  VARCHAR(150),
  category         VARCHAR(50),
  link             TEXT,
  status           VARCHAR(20) NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending', 'active', 'rejected')),
  slip_url         TEXT,
  payment_ref      VARCHAR(100),
  amount_lkr       NUMERIC(10,2),
  expires_at       TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sponsored_ads_status     ON sponsored_ads (status);
CREATE INDEX IF NOT EXISTS idx_sponsored_ads_user       ON sponsored_ads (user_id);
CREATE INDEX IF NOT EXISTS idx_sponsored_ads_expires_at ON sponsored_ads (expires_at)
  WHERE status = 'active' AND expires_at IS NOT NULL;

-- Notify PostgREST to reload its schema cache so it can see the table
NOTIFY pgrst, 'reload schema';
