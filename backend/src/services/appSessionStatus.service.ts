import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "../config/supabase.js";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type AppSessionEventType =
  | "session.started"
  | "session.heartbeat"
  | "session.activity"
  | "session.ended";

export interface AppSessionEvent {
  event: AppSessionEventType;
  session_ref: string;
  activity_at?: string;
}

export class AppSessionReportError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "AppSessionReportError";
  }
}

function isTrustedSupabaseUrl(value: string): boolean {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      /^[a-z0-9-]+\.supabase\.co$/i.test(url.hostname) &&
      !url.port &&
      !url.username &&
      !url.password &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash
    );
  } catch {
    return false;
  }
}

export async function recordAppSessionEvent(
  clientId: string,
  accessToken: string,
  event: AppSessionEvent
): Promise<void> {
  if (!supabaseAdmin) {
    throw new AppSessionReportError(
      503,
      "Session reporting is not configured."
    );
  }

  const { data: integration, error: integrationError } =
    await supabaseAdmin
      .from("identity_app_integrations")
      .select(
        "oauth_client_id, supabase_url, supabase_publishable_key, identity_provider"
      )
      .eq("oauth_client_id", clientId)
      .eq("enabled", true)
      .maybeSingle();

  if (integrationError) {
    throw integrationError;
  }

  if (!integration) {
    throw new AppSessionReportError(
      404,
      "Session reporting is not enabled for this app."
    );
  }

  if (
    !isTrustedSupabaseUrl(integration.supabase_url) ||
    !integration.supabase_publishable_key.startsWith(
      "sb_publishable_"
    )
  ) {
    throw new Error("The app integration configuration is invalid.");
  }

  const appAuth = createClient(
    integration.supabase_url,
    integration.supabase_publishable_key,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    }
  );
  const {
    data: { user: appUser },
    error: appUserError,
  } = await appAuth.auth.getUser(accessToken);

  if (appUserError || !appUser) {
    throw new AppSessionReportError(
      401,
      "A valid app session is required."
    );
  }

  const identity = appUser.identities?.find(
    (candidate) =>
      candidate.provider === integration.identity_provider
  );
  const centralSubject = identity?.identity_data?.sub;

  if (
    typeof centralSubject !== "string" ||
    !uuidPattern.test(centralSubject)
  ) {
    throw new AppSessionReportError(
      403,
      "The app user is not linked to this central identity."
    );
  }

  const { data: centralUser, error: centralUserError } =
    await supabaseAdmin.auth.admin.getUserById(centralSubject);

  if (centralUserError || !centralUser.user) {
    throw new AppSessionReportError(
      403,
      "The app user is not linked to this central identity."
    );
  }

  const { data: accepted, error: eventError } =
    await supabaseAdmin.rpc(
      "identity_record_app_session_event",
      {
        p_oauth_client_id: integration.oauth_client_id,
        p_user_id: centralUser.user.id,
        p_session_ref: event.session_ref,
        p_event_type: event.event,
        p_activity_at: event.activity_at ?? null,
      }
    );

  if (eventError) {
    throw eventError;
  }

  if (accepted !== true) {
    throw new AppSessionReportError(
      409,
      "The app session is no longer active."
    );
  }
}
