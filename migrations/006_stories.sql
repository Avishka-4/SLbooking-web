-- Community Stories (user-submitted blog posts)
-- user_id is stored but not FK-constrained so both custom-auth and
-- Supabase-Auth users can post without a public.users row.
CREATE TABLE IF NOT EXISTS stories (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL,
  author_name   VARCHAR(100) NOT NULL DEFAULT 'Community Member',
  author_avatar TEXT,
  title         VARCHAR(300) NOT NULL,
  description   TEXT NOT NULL,
  category      VARCHAR(50) NOT NULL DEFAULT 'Travel',
  media_urls    JSONB NOT NULL DEFAULT '[]',
  status        VARCHAR(20) NOT NULL DEFAULT 'published'
                  CHECK (status IN ('published', 'draft', 'hidden')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stories_user     ON stories (user_id);
CREATE INDEX IF NOT EXISTS idx_stories_status   ON stories (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stories_category ON stories (category) WHERE status = 'published';
