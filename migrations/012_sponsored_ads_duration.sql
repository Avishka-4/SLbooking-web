-- Store the purchased duration on sponsored_ads so expires_at can be set on approval
ALTER TABLE sponsored_ads
  ADD COLUMN IF NOT EXISTS duration_days INT;
