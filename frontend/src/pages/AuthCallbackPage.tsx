import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../config/supabase";
import {
  getOAuthConsentReturnToFromSearch,
  withOAuthConsentReturnTo,
} from "../utils/oauthContinuation";

type CallbackResult =
  | { kind: "error"; message: string }
  | { kind: "navigate"; path: string };

async function completeAuthCallback(): Promise<CallbackResult> {
  try {
    const params = new URLSearchParams(window.location.search);
    const returnTo = getOAuthConsentReturnToFromSearch(
      window.location.search
    );
    const verificationSuccessPath =
      withOAuthConsentReturnTo(
        "/auth/verification-success",
        returnTo
      );
    const mfaPath = withOAuthConsentReturnTo(
      "/mfa",
      returnTo
    );
    const hashParams = new URLSearchParams(
      window.location.hash.slice(1)
    );
    const hasTokenHash = params.has("token_hash");
    const tokenHash = params.get("token_hash");
    const verificationType = params.get("type");

    if (hasTokenHash) {
      const callbackUrl = new URL(window.location.href);
      callbackUrl.searchParams.delete("token_hash");
      callbackUrl.searchParams.delete("type");
      window.history.replaceState(
        window.history.state,
        "",
        `${callbackUrl.pathname}${callbackUrl.search}${callbackUrl.hash}`
      );
    }

    if (
      params.has("error") ||
      params.has("error_code") ||
      hashParams.has("error") ||
      hashParams.has("error_code")
    ) {
      return {
        kind: "error",
        message: "This verification link is invalid or has expired.",
      };
    }

    if (hasTokenHash) {
      if (!tokenHash || verificationType !== "signup") {
        return {
          kind: "error",
          message: "This verification link is invalid or has expired.",
        };
      }

      const { data: verificationData, error: verificationError } =
        await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: "signup",
        });

      if (verificationError || !verificationData.session) {
        return {
          kind: "error",
          message:
            "This verification link is invalid, expired, or already used. Request a new verification email.",
        };
      }
    }

    // The Supabase client handles legacy PKCE callbacks from the URL.
    const { data, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError || !data.session) {
      return {
        kind: "error",
        message:
          "Unable to establish a session from this link. If it was opened in a different browser, try signing in after verification or request a new link.",
      };
    }

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (
      userError ||
      !userData.user ||
      !userData.user.email_confirmed_at
    ) {
      return {
        kind: "error",
        message: "Unable to verify your account. Please sign in again.",
      };
    }

    const { data: assurance, error: assuranceError } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

    if (assuranceError || !assurance) {
      return {
        kind: "error",
        message: "Unable to verify authentication security.",
      };
    }

    if (
      assurance.nextLevel === "aal2" &&
      assurance.currentLevel !== "aal2"
    ) {
      return { kind: "navigate", path: mfaPath };
    }

    return {
      kind: "navigate",
      path: verificationSuccessPath,
    };
  } catch {
    return {
      kind: "error",
      message:
        "Something went wrong during authentication. Please try again.",
    };
  }
}

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const callbackResult = useRef<Promise<CallbackResult> | null>(null);
  const returnTo = getOAuthConsentReturnToFromSearch(
    window.location.search
  );
  const loginPath = withOAuthConsentReturnTo(
    "/login",
    returnTo
  );

  useEffect(() => {
    let active = true;

    callbackResult.current ??= completeAuthCallback();

    void callbackResult.current.then((result) => {
      if (!active) return;

      if (result.kind === "error") {
        setError(result.message);
        return;
      }

      navigate(result.path, { replace: true });
    });

    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <main>
      <h1>The OS — Identity</h1>

      {error ? (
        <>
          <h2>Authentication unsuccessful</h2>

          <p role="alert" style={{ color: "red" }}>
            {error}
          </p>

          <Link to={loginPath}>Return to sign in</Link>
        </>
      ) : (
        <>
          <h2>Completing authentication</h2>

          <p role="status">
            Please wait while we verify your session.
          </p>
        </>
      )}
    </main>
  );
}
