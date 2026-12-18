CREATE TABLE public.identity_app_integrations (
  oauth_client_id uuid PRIMARY KEY
    REFERENCES auth.oauth_clients (id) ON DELETE CASCADE,
  supabase_url text NOT NULL
    CHECK (supabase_url ~ '^https://[a-z0-9-]+\.supabase\.co$'),
  supabase_publishable_key text NOT NULL
    CHECK (starts_with(supabase_publishable_key, 'sb_publishable_')),
  identity_provider text NOT NULL
    CHECK (length(trim(identity_provider)) > 0),
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.identity_app_integrations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.identity_app_integrations
  FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.identity_app_integrations TO service_role;

CREATE TABLE public.identity_app_sessions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  oauth_client_id uuid NOT NULL
    REFERENCES public.identity_app_integrations (oauth_client_id)
    ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  session_ref uuid NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  last_heartbeat_at timestamptz NOT NULL DEFAULT now(),
  last_activity_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (oauth_client_id, user_id, session_ref)
);

CREATE INDEX identity_app_sessions_user_app_idx
  ON public.identity_app_sessions (user_id, oauth_client_id);
CREATE INDEX identity_app_sessions_heartbeat_idx
  ON public.identity_app_sessions (oauth_client_id, user_id, last_heartbeat_at)
  WHERE ended_at IS NULL;

ALTER TABLE public.identity_app_sessions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.identity_app_sessions
  FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON public.identity_app_sessions TO service_role;
GRANT USAGE, SELECT
  ON SEQUENCE public.identity_app_sessions_id_seq TO service_role;

CREATE OR REPLACE FUNCTION public.identity_record_app_session_event(
  p_oauth_client_id uuid,
  p_user_id uuid,
  p_session_ref uuid,
  p_event_type text,
  p_activity_at timestamptz DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, auth
AS $$
DECLARE
  affected_rows integer;
BEGIN
  IF p_event_type = 'session.started' THEN
    INSERT INTO public.identity_app_sessions (
      oauth_client_id,
      user_id,
      session_ref,
      started_at,
      last_heartbeat_at,
      last_activity_at,
      updated_at
    )
    VALUES (
      p_oauth_client_id,
      p_user_id,
      p_session_ref,
      now(),
      now(),
      now(),
      now()
    )
    ON CONFLICT (oauth_client_id, user_id, session_ref)
    DO UPDATE SET
      last_heartbeat_at = now(),
      last_activity_at = GREATEST(
        identity_app_sessions.last_activity_at,
        now()
      ),
      updated_at = now()
    WHERE identity_app_sessions.ended_at IS NULL;
  ELSIF p_event_type = 'session.heartbeat' THEN
    UPDATE public.identity_app_sessions
    SET last_heartbeat_at = now(),
        updated_at = now()
    WHERE oauth_client_id = p_oauth_client_id
      AND user_id = p_user_id
      AND session_ref = p_session_ref
      AND ended_at IS NULL;
  ELSIF p_event_type = 'session.activity' THEN
    IF p_activity_at IS NULL THEN
      RAISE EXCEPTION 'Activity timestamp is required';
    END IF;

    UPDATE public.identity_app_sessions
    SET last_activity_at = GREATEST(last_activity_at, p_activity_at),
        updated_at = now()
    WHERE oauth_client_id = p_oauth_client_id
      AND user_id = p_user_id
      AND session_ref = p_session_ref
      AND ended_at IS NULL;
  ELSIF p_event_type = 'session.ended' THEN
    UPDATE public.identity_app_sessions
    SET ended_at = COALESCE(ended_at, now()),
        updated_at = now()
    WHERE oauth_client_id = p_oauth_client_id
      AND user_id = p_user_id
      AND session_ref = p_session_ref;
  ELSE
    RAISE EXCEPTION 'Unsupported app session event';
  END IF;

  GET DIAGNOSTICS affected_rows = ROW_COUNT;
  RETURN affected_rows > 0;
END;
$$;

REVOKE ALL
  ON FUNCTION public.identity_record_app_session_event(
    uuid, uuid, uuid, text, timestamptz
  )
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE
  ON FUNCTION public.identity_record_app_session_event(
    uuid, uuid, uuid, text, timestamptz
  )
  TO service_role;

CREATE OR REPLACE FUNCTION public.identity_list_oauth_app_history_with_sessions(
  p_user_id uuid
)
RETURNS TABLE (
  client_id text,
  client_name text,
  client_uri text,
  scopes text,
  granted_at timestamptz,
  revoked_at timestamptz,
  session_state text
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
    oauth_consent.granted_at,
    oauth_consent.revoked_at,
    COALESCE(session_status.session_state, 'idle')
  FROM auth.oauth_consents AS oauth_consent
  JOIN auth.oauth_clients AS oauth_client
    ON oauth_client.id = oauth_consent.client_id
  LEFT JOIN LATERAL (
    SELECT CASE
      WHEN bool_or(
        app_session.ended_at IS NULL
        AND app_session.last_heartbeat_at >= now() - interval '3 hours'
        AND app_session.last_activity_at >= now() - interval '2 hours'
      ) THEN 'active'
      WHEN bool_or(
        app_session.ended_at IS NULL
        AND app_session.last_heartbeat_at >= now() - interval '3 hours'
      ) THEN 'idle'
      WHEN count(app_session.id) > 0 THEN 'offline'
      ELSE 'idle'
    END AS session_state
    FROM public.identity_app_sessions AS app_session
    WHERE app_session.oauth_client_id = oauth_client.id
      AND app_session.user_id = p_user_id
  ) AS session_status ON true
  WHERE oauth_consent.user_id = p_user_id
  ORDER BY oauth_consent.granted_at DESC;
$$;

REVOKE ALL
  ON FUNCTION public.identity_list_oauth_app_history_with_sessions(uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE
  ON FUNCTION public.identity_list_oauth_app_history_with_sessions(uuid)
  TO service_role;
