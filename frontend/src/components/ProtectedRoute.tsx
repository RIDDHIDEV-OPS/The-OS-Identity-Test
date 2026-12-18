
import { useState } from "react";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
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
    return (
      <main>
        <h1>The OS — Identity</h1>
        <h2>Verifying your session</h2>

        <p role="status">
          Please wait...
        </p>
      </main>
    );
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
      <main>
        <h1>The OS — Identity</h1>
        <h2>Email verification required</h2>

        <p>
          Please verify your email address before
          accessing your account.
        </p>

        <button
          type="button"
          onClick={() => void refreshAuthState()}
        >
          Check verification status
        </button>

        <p>
          <button
            type="button"
            onClick={() => void handleLogout()}
          >
            Sign out
          </button>
        </p>

        {actionError && (
          <p role="alert">{actionError}</p>
        )}
      </main>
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
      <main>
        <h1>The OS — Identity</h1>
        <h2>Authentication unavailable</h2>

        <p role="alert">
          {error ||
            "Unable to validate your authentication."}
        </p>

        <button
          type="button"
          onClick={() => void refreshAuthState()}
        >
          Try again
        </button>

        <p>
          <button
            type="button"
            onClick={() => void handleLogout()}
          >
            Sign out
          </button>
        </p>

        {actionError && (
          <p role="alert">{actionError}</p>
        )}
      </main>
    );
  }

  // Allow partially authenticated users
  // to complete MFA verification.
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
    <main>
      <h1>The OS — Identity</h1>
      <h2>Access unavailable</h2>

      <p>
        Unable to determine your authentication status.
      </p>
    </main>
  );
}
