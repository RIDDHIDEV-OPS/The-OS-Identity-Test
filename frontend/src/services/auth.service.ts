
import { supabase } from "../config/supabase";
import { getOAuthConsentReturnTo } from "../utils/oauthContinuation";

const APP_URL = import.meta.env.VITE_APP_URL;

// Register a new user
export async function signUp(
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  returnTo: string | null = null
) {
  const callbackUrl = new URL(
    `${APP_URL}/auth/callback`
  );
  const safeReturnTo = getOAuthConsentReturnTo(returnTo);

  callbackUrl.searchParams.set("returnTo", safeReturnTo ?? "");

  return supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo: callbackUrl.toString(),
      data: {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
      },
    },
  });
}

// Resend an email verification link for a signup
export async function resendSignupVerification(
  email: string,
  returnTo: string | null = null
) {
  const callbackUrl = new URL(
    `${APP_URL}/auth/callback`
  );
  const safeReturnTo = getOAuthConsentReturnTo(returnTo);

  callbackUrl.searchParams.set("returnTo", safeReturnTo ?? "");

  return supabase.auth.resend({
    type: "signup",
    email: email.trim(),
    options: {
      emailRedirectTo: callbackUrl.toString(),
    },
  });
}

// Authenticate an existing user
export async function signIn(
  email: string,
  password: string
) {
  return supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
}

// Sign out of the current session
export async function signOut() {
  return supabase.auth.signOut({
    scope: "local",
  });
}

// Sign out of all active sessions across devices
export async function signOutAllDevices() {
  return supabase.auth.signOut({
    scope: "global",
  });
}

// Update the authenticated user's profile metadata
export async function updateUserProfile(
  firstName: string,
  lastName: string
) {
  return supabase.auth.updateUser({
    data: {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
    },
  });
}

// Update or remove the authenticated user's profile avatar image
export async function updateUserAvatar(avatarUrl: string | null) {
  return supabase.auth.updateUser({
    data: {
      avatar_url: avatarUrl,
    },
  });
}

// Request an email address change for the authenticated user
export async function updateUserEmail(email: string) {
  const callbackUrl = new URL(`${APP_URL}/auth/callback`);

  return supabase.auth.updateUser(
    {
      email: email.trim(),
    },
    {
      emailRedirectTo: callbackUrl.toString(),
    }
  );
}

// Retrieve the current browser session
export async function getSession() {
  return supabase.auth.getSession();
}

// Retrieve the authenticated user
export async function getUser() {
  return supabase.auth.getUser();
}

// Request a password recovery email
export async function requestPasswordReset(
  email: string,
  returnTo: string | null = null
) {
  const redirectUrl = new URL(
    `${APP_URL}/auth/reset-password`
  );
  const safeReturnTo = getOAuthConsentReturnTo(returnTo);

  redirectUrl.searchParams.set("returnTo", safeReturnTo ?? "");

  return supabase.auth.resetPasswordForEmail(
    email.trim(),
    {
      redirectTo: redirectUrl.toString(),
    }
  );
}

// Update the authenticated user's password
export async function updatePassword(
  password: string
) {
  return supabase.auth.updateUser({
    password,
  });
}
