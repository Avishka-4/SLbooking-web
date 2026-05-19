-- Migration 002: Payment slip upload support for manual bank transfer verification

ALTER TABLE payments ADD COLUMN IF NOT EXISTS slip_url VARCHAR(500);

-- Extend status check to include pending_verification (set when slip uploaded, awaiting admin review)
ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_status_check;
ALTER TABLE payments ADD CONSTRAINT payments_status_check
  CHECK (status IN ('pending', 'pending_verification', 'completed', 'failed', 'refunded'));
