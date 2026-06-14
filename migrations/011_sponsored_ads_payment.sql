-- Link sponsored ads to their payment receipts
ALTER TABLE sponsored_ads
  ADD COLUMN IF NOT EXISTS user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS slip_url    TEXT,
  ADD COLUMN IF NOT EXISTS payment_ref VARCHAR(100),
  ADD COLUMN IF NOT EXISTS amount_lkr  NUMERIC(10,2);

CREATE INDEX IF NOT EXISTS idx_sponsored_ads_user ON sponsored_ads (user_id);
