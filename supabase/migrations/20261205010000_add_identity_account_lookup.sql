CREATE OR REPLACE FUNCTION public.identity_account_exists(p_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users AS identity_user
    WHERE lower(identity_user.email) = lower(trim(p_email))
  );
$$;

REVOKE ALL
  ON FUNCTION public.identity_account_exists(text)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE
  ON FUNCTION public.identity_account_exists(text)
  TO service_role;
