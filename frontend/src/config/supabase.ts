
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl) {
  throw new Error("VITE_SUPABASE_URL is missing");
}

if (!supabasePublishableKey) {
  throw new Error("VITE_SUPABASE_PUBLISHABLE_KEY is missing");
}

if (!supabasePublishableKey.startsWith("sb_publishable_")) {
  throw new Error("Expected a Supabase publishable key");
}

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      flowType: "pkce",
      storageKey: "the-os-identity-session",
    },
  }
);

// Track the password recovery context in memory.
let recoveryUserId: string | null = null;

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "PASSWORD_RECOVERY" && session) {
    recoveryUserId = session.user.id;
  }

  if (event === "SIGNED_OUT") {
    recoveryUserId = null;
  }

  if (
    recoveryUserId &&
    session &&
    session.user.id !== recoveryUserId
  ) {
    recoveryUserId = null;
  }
});

export function isPasswordRecoverySession(
  userId: string
): boolean {
  return recoveryUserId === userId;
}

export function markPasswordRecoverySession(
  userId: string
) {
  recoveryUserId = userId;
}

export function clearPasswordRecoverySession() {
  recoveryUserId = null;
}
