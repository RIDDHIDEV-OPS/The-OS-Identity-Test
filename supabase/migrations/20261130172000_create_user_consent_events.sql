CREATE TABLE public.user_consent_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  policy_set_version text NOT NULL
    CHECK (length(btrim(policy_set_version)) > 0),
  preferences jsonb NOT NULL
    CHECK (
      jsonb_typeof(preferences) = 'object'
      AND preferences ->> 'terms_and_conditions' = 'true'
      AND preferences ->> 'privacy_notice' = 'true'
      AND preferences ->> 'essentials' = 'true'
      AND jsonb_typeof(preferences -> 'marketing') = 'boolean'
      AND jsonb_typeof(preferences -> 'data_analytics') = 'boolean'
    ),
  accepted_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX user_consent_events_current_lookup
  ON public.user_consent_events (
    user_id,
    policy_set_version,
    accepted_at DESC
  );

ALTER TABLE public.user_consent_events
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own consent events"
  ON public.user_consent_events
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can record their own consent events"
  ON public.user_consent_events
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

REVOKE ALL ON TABLE public.user_consent_events
  FROM anon, authenticated;

GRANT SELECT ON TABLE public.user_consent_events
  TO authenticated;

GRANT INSERT (user_id, policy_set_version, preferences)
  ON TABLE public.user_consent_events
  TO authenticated;
