-- Migration 009: Message retention policy (minimum 60 days / ~2 months)
--
-- POLICY:
--   • Messages are purged after 60 days.
--   • Conversations are NEVER deleted — they stay in the message list
--     for both users and admin even after all messages have been purged.
--
-- To trigger cleanup call: GET /api/cron/cleanup-messages
-- (protected by CRON_SECRET header)
--
-- To enable automatic scheduling in Supabase using pg_cron:
--   SELECT cron.schedule('cleanup-old-messages', '0 3 * * *', 'SELECT cleanup_old_messages()');
-- To disable:
--   SELECT cron.unschedule('cleanup-old-messages');

-- ============================================================
-- Function: cleanup_old_messages
-- Deletes messages older than 60 days. Returns the number of rows deleted.
-- ============================================================
CREATE OR REPLACE FUNCTION cleanup_old_messages(p_retention_days INT DEFAULT 60)
RETURNS INT AS $$
DECLARE
  deleted_count INT;
BEGIN
  -- Only delete messages that are strictly older than p_retention_days
  DELETE FROM messages
  WHERE created_at < NOW() - (p_retention_days || ' days')::INTERVAL;

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- View: recent_messages  (last 60 days — for display/API use)
-- ============================================================
CREATE OR REPLACE VIEW recent_messages AS
SELECT *
FROM messages
WHERE created_at >= NOW() - INTERVAL '60 days';

COMMENT ON FUNCTION cleanup_old_messages IS
  'Deletes messages older than the given retention period (default 60 days). Schedule daily.';
