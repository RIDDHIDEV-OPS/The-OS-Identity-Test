import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeftIcon,
  SplitLayout,
} from "@os/design-system";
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
    <SplitLayout
      brandSlot={
        <Link className="os-brand" to="/" aria-label="The OS Identity home">
          <span className="os-brand-mark" aria-hidden="true">O</span>
          <span className="os-brand-name">
            <span>The OS</span>
            <span>IDENTITY</span>
          </span>
        </Link>
      }
      headerLabel="CENTRAL IDENTITY"
      eyebrow="AUTHENTICATION CALLBACK"
      headline={error ? "Verification" : "Completing"}
      headlineAccent={error ? "unsuccessful." : "authentication."}
      description={
        error
          ? "The verification link could not be completed. Request a fresh link or return to sign in."
          : "Please wait while we securely verify your confirmation token and prepare your session."
      }
      statusNote="Cross-browser token verification"
      footerLeft={<Link to="/">Back to The OS Identity</Link>}
      footerRight="One sign-in across your connected apps"
    >
      {error ? (
        <>
          <div className="os-card-header">
            <p className="os-eyebrow">VERIFICATION ERROR</p>
            <h2 className="os-card-title">Authentication unsuccessful</h2>
          </div>

          <div className="os-form">
            <p className="os-alert os-alert--error" role="alert">
              {error}
            </p>
          </div>

          <p className="os-card-meta">
            <Link className="os-link os-back-link" to={loginPath}>
              <ArrowLeftIcon />
              Return to sign in
            </Link>
          </p>
        </>
      ) : (
        <div
          className="os-loading-screen"
          style={{ minHeight: "260px" }}
          role="status"
        >
          <span className="os-spinner" aria-hidden="true" />
          <p>Please wait while we verify your session...</p>
        </div>
      )}
    </SplitLayout>
  );
}
