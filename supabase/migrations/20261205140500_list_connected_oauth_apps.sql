CREATE OR REPLACE FUNCTION public.identity_list_connected_oauth_apps(
  p_user_id uuid
)
RETURNS TABLE (
  client_id text,
  client_name text,
  client_uri text,
  scopes text,
  granted_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, auth
AS $$
  SELECT
    oauth_client.id::text,
    COALESCE(
      NULLIF(trim(oauth_client.client_name), ''),
      oauth_client.id::text
    ),
    oauth_client.client_uri,
    oauth_consent.scopes,
    oauth_consent.granted_at
  FROM auth.oauth_consents AS oauth_consent
  JOIN auth.oauth_clients AS oauth_client
    ON oauth_client.id = oauth_consent.client_id
  WHERE oauth_consent.user_id = p_user_id
    AND oauth_consent.revoked_at IS NULL
    AND oauth_client.deleted_at IS NULL
  ORDER BY oauth_consent.granted_at DESC;
$$;

REVOKE ALL
  ON FUNCTION public.identity_list_connected_oauth_apps(uuid)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE
  ON FUNCTION public.identity_list_connected_oauth_apps(uuid)
  TO service_role;
