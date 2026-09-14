-- Password recovery for the public.users accounts used by the application's login.
BEGIN;

-- Only the server can read or mutate password reset tokens.
ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.password_reset_tokens FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.password_reset_tokens TO service_role;

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_created
  ON public.password_reset_tokens (user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.issue_password_reset(p_email TEXT, p_token_hash TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE v_user_id UUID;
BEGIN
  -- Serialize requests per account so concurrent requests cannot evade the limits.
  SELECT id INTO v_user_id FROM public.users WHERE email = p_email FOR UPDATE;
  IF NOT FOUND THEN RETURN FALSE; END IF;
  IF EXISTS (
    SELECT 1 FROM public.password_reset_tokens
    WHERE user_id = v_user_id AND created_at > NOW() - INTERVAL '1 minute'
  ) OR (
    SELECT COUNT(*) FROM public.password_reset_tokens
    WHERE user_id = v_user_id AND created_at > NOW() - INTERVAL '1 hour'
  ) >= 5 THEN RETURN FALSE; END IF;
  INSERT INTO public.password_reset_tokens (user_id, token_hash, expires_at)
  VALUES (v_user_id, p_token_hash, NOW() + INTERVAL '1 hour');
  RETURN TRUE;
END;
$$;

-- Replace the earlier function, which updated a password without validating its token.
CREATE OR REPLACE FUNCTION public.confirm_reset_password(
  p_user_id UUID, p_token_hash TEXT, p_password_hash TEXT
) RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Every reset for an account locks its user first, including different reset tokens.
  PERFORM id FROM public.users WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_RESET_TOKEN'; END IF;
  UPDATE public.password_reset_tokens SET used_at = NOW()
  WHERE user_id = p_user_id AND token_hash = p_token_hash
    AND used_at IS NULL AND expires_at > clock_timestamp();
  IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_RESET_TOKEN'; END IF;
  UPDATE public.users SET password_hash = p_password_hash, updated_at = NOW()
  WHERE id = p_user_id;
  UPDATE public.password_reset_tokens SET used_at = NOW()
  WHERE user_id = p_user_id AND used_at IS NULL;
  DELETE FROM public.refresh_tokens WHERE user_id = p_user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.issue_password_reset(TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.issue_password_reset(TEXT, TEXT) TO service_role;
REVOKE ALL ON FUNCTION public.confirm_reset_password(UUID, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_reset_password(UUID, TEXT, TEXT) TO service_role;

NOTIFY pgrst, 'reload schema';
COMMIT;
