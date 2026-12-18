import { useState } from "react";
import type { ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import {
  Button,
  LoadingScreen,
  SplitLayout,
} from "@os/design-system";
import { useAuth } from "../hooks/useAuth";
import {
  getOAuthConsentReturnToFromSearch,
  withOAuthConsentReturnTo,
} from "../utils/oauthContinuation";

interface ProtectedRouteProps {
  children: ReactNode;
  mode?: "authenticated" | "mfa";
}

export default function ProtectedRoute({
  children,
  mode = "authenticated",
}: ProtectedRouteProps) {
  const {
    status,
    error,
    refreshAuthState,
    logout,
  } = useAuth();
  const location = useLocation();
  const returnTo = getOAuthConsentReturnToFromSearch(
    location.search
  );

  const [actionError, setActionError] = useState("");

  async function handleLogout() {
    setActionError("");

    try {
      await logout();
    } catch {
      setActionError(
        "Unable to sign out. Please try again."
      );
    }
  }

  // Wait until authentication checks are complete.
  if (status === "loading") {
    return <LoadingScreen message="Verifying your session..." />;
  }

  // Redirect unauthenticated users to login.
  if (status === "unauthenticated") {
    return (
      <Navigate
        to={withOAuthConsentReturnTo("/login", returnTo)}
        replace
      />
    );
  }

  // Restrict access until email verification is complete.
  if (status === "unverified") {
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
        eyebrow="ACCOUNT ACCESS"
        headline="Verify your"
        headlineAccent="email first."
        description="Please verify your email address before accessing your account across the ecosystem."
        statusNote="Email confirmation required"
        footerLeft={<Link to="/">Back to The OS Identity</Link>}
      >
        <div className="os-card-header">
          <p className="os-eyebrow">VERIFICATION REQUIRED</p>
          <h2 className="os-card-title">Email verification required</h2>
          <p className="os-card-description">
            Please verify your email address before accessing your account.
          </p>
        </div>

        <div className="os-form">
          {actionError && (
            <p className="os-alert os-alert--error" role="alert">
              {actionError}
            </p>
          )}

          <Button
            variant="primary"
            fullWidth
            onClick={() => void refreshAuthState()}
          >
            Check verification status
          </Button>

          <Button
            variant="secondary"
            fullWidth
            onClick={() => void handleLogout()}
          >
            Sign out
          </Button>
        </div>
      </SplitLayout>
    );
  }

  // Restrict recovery sessions to password reset.
  if (status === "recovery_required") {
    return (
      <Navigate
        to="/auth/reset-password"
        replace
      />
    );
  }

  // Handle authentication validation failures.
  if (status === "error") {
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
        eyebrow="SESSION STATUS"
        headline="Authentication"
        headlineAccent="unavailable."
        description="We could not validate your current session. Retry below or sign out to start fresh."
        statusNote="Central identity verification"
        footerLeft={<Link to="/">Back to The OS Identity</Link>}
      >
        <div className="os-card-header">
          <p className="os-eyebrow">SESSION CHECK</p>
          <h2 className="os-card-title">Authentication unavailable</h2>
          <p className="os-card-description">
            Unable to validate your authentication right now.
          </p>
        </div>

        <div className="os-form">
          <p className="os-alert os-alert--error" role="alert">
            {error || "Unable to validate your authentication."}
          </p>

          {actionError && (
            <p className="os-alert os-alert--error" role="alert">
              {actionError}
            </p>
          )}

          <Button
            variant="primary"
            fullWidth
            onClick={() => void refreshAuthState()}
          >
            Try again
          </Button>

          <Button
            variant="secondary"
            fullWidth
            onClick={() => void handleLogout()}
          >
            Sign out
          </Button>
        </div>
      </SplitLayout>
    );
  }

  // Allow partially authenticated users to complete MFA verification.
  if (status === "mfa_required") {
    if (mode === "mfa") {
      return <>{children}</>;
    }

    return <Navigate to="/mfa" replace />;
  }

  // Allow fully authenticated users.
  if (status === "authenticated") {
    if (mode === "mfa") {
      return <Navigate to="/account" replace />;
    }

    return <>{children}</>;
  }

  // Fail closed for unexpected authentication states.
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
      eyebrow="SESSION STATUS"
      headline="Access"
      headlineAccent="unavailable."
      description="Unable to determine your authentication status."
      footerLeft={<Link to="/">Back to The OS Identity</Link>}
    >
      <div className="os-card-header">
        <p className="os-eyebrow">ACCESS CHECK</p>
        <h2 className="os-card-title">Access unavailable</h2>
        <p className="os-card-description">
          Unable to determine your authentication status.
        </p>
      </div>
    </SplitLayout>
  );
}
