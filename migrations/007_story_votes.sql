-- Add vote count cache columns to stories
ALTER TABLE stories ADD COLUMN IF NOT EXISTS upvotes   INT NOT NULL DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS downvotes INT NOT NULL DEFAULT 0;

-- Per-user vote tracking (PRIMARY KEY prevents double voting)
CREATE TABLE IF NOT EXISTS story_votes (
  story_id   UUID        NOT NULL,
  user_id    UUID        NOT NULL,
  vote       VARCHAR(4)  NOT NULL CHECK (vote IN ('up', 'down')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (story_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_story_votes_user ON story_votes (user_id);

-- Atomic vote handler — handles toggle-off, switch, and new vote in one call
CREATE OR REPLACE FUNCTION vote_story(
  p_story_id UUID,
  p_user_id  UUID,
  p_vote     VARCHAR(4)
) RETURNS JSON
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_existing  VARCHAR(4);
  v_user_vote TEXT := NULL;
BEGIN
  SELECT vote INTO v_existing
  FROM story_votes
  WHERE story_id = p_story_id AND user_id = p_user_id;

  IF v_existing = p_vote THEN
    -- Same vote again → toggle off
    DELETE FROM story_votes
    WHERE story_id = p_story_id AND user_id = p_user_id;

    IF p_vote = 'up' THEN
      UPDATE stories SET upvotes   = GREATEST(upvotes   - 1, 0) WHERE id = p_story_id;
    ELSE
      UPDATE stories SET downvotes = GREATEST(downvotes - 1, 0) WHERE id = p_story_id;
    END IF;
    v_user_vote := NULL;

  ELSIF v_existing IS NOT NULL THEN
    -- Opposite vote → switch
    UPDATE story_votes SET vote = p_vote, created_at = NOW()
    WHERE story_id = p_story_id AND user_id = p_user_id;

    IF p_vote = 'up' THEN
      UPDATE stories
      SET upvotes   = upvotes + 1,
          downvotes = GREATEST(downvotes - 1, 0)
      WHERE id = p_story_id;
    ELSE
      UPDATE stories
      SET downvotes = downvotes + 1,
          upvotes   = GREATEST(upvotes   - 1, 0)
      WHERE id = p_story_id;
    END IF;
    v_user_vote := p_vote;

  ELSE
    -- No existing vote → insert
    INSERT INTO story_votes (story_id, user_id, vote)
    VALUES (p_story_id, p_user_id, p_vote);

    IF p_vote = 'up' THEN
      UPDATE stories SET upvotes   = upvotes   + 1 WHERE id = p_story_id;
    ELSE
      UPDATE stories SET downvotes = downvotes + 1 WHERE id = p_story_id;
    END IF;
    v_user_vote := p_vote;
  END IF;

  RETURN (
    SELECT json_build_object(
      'upvotes',   upvotes,
      'downvotes', downvotes,
      'user_vote', v_user_vote
    )
    FROM stories WHERE id = p_story_id
  );
END;
$$;
