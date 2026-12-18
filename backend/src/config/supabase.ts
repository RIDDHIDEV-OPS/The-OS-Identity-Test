
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabasePublishableKey =
  process.env.SUPABASE_PUBLISHABLE_KEY;
const supabaseServiceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  throw new Error("SUPABASE_URL is missing");
}

if (!supabasePublishableKey) {
  throw new Error("SUPABASE_PUBLISHABLE_KEY is missing");
}

if (!supabasePublishableKey.startsWith("sb_publishable_")) {
  throw new Error("Expected a Supabase publishable key");
}

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  }
);

export const supabaseAdmin = supabaseServiceRoleKey
  ? createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    })
  : null;

export const identityConfig = {
  supabaseUrl,
  issuer: `${supabaseUrl}/auth/v1`,
  discoveryUrl:
    `${supabaseUrl}/auth/v1/.well-known/openid-configuration`,
  jwksUrl:
    `${supabaseUrl}/auth/v1/.well-known/jwks.json`,
};
