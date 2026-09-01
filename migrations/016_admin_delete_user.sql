-- Safely remove a non-admin account and all user-owned data that is not
-- protected by a foreign key. Called only from the service-role admin API.

CREATE OR REPLACE FUNCTION public.admin_delete_user_account(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role VARCHAR(10);
  v_deleted_count INTEGER;
BEGIN
  SELECT role
  INTO v_role
  FROM public.users
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  IF v_role = 'admin' THEN
    RAISE EXCEPTION 'Admin accounts cannot be deleted by this function'
      USING ERRCODE = '42501';
  END IF;

  -- stories/story_votes intentionally pre-date their foreign keys. Remove both
  -- votes cast by this user and votes attached to stories owned by this user.
  DELETE FROM public.story_votes
  WHERE user_id = p_user_id
     OR story_id IN (
       SELECT id FROM public.stories WHERE user_id = p_user_id
     );

  DELETE FROM public.stories WHERE user_id = p_user_id;

  -- Schema FKs cascade profiles, tokens, listings, conversations, likes and
  -- subscriptions. Reviews, payments and ads retain history anonymously.
  DELETE FROM public.users
  WHERE id = p_user_id AND role <> 'admin';

  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RETURN v_deleted_count = 1;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_delete_user_account(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_delete_user_account(UUID) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_delete_user_account(UUID) TO service_role;

COMMENT ON FUNCTION public.admin_delete_user_account(UUID) IS
  'Atomically deletes a non-admin public account and its non-FK story data; service role only.';
