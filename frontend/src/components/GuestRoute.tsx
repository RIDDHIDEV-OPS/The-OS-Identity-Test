import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getOAuthConsentReturnToFromSearch } from "../utils/oauthContinuation";

interface GuestRouteProps {
  children: ReactNode;
}

export default function GuestRoute({
  children,
}: GuestRouteProps) {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return (
      <main>
        <h1>The OS — Identity</h1>
        <h2>Verifying your session</h2>
        <p role="status">Please wait...</p>
      </main>
    );
  }

  if (status === "authenticated") {
    return (
      <Navigate
        to={
          getOAuthConsentReturnToFromSearch(location.search) ??
          "/account"
        }
        replace
      />
    );
  }

  if (status === "mfa_required") {
    return <Navigate to="/mfa" replace />;
  }

  if (status === "recovery_required") {
    return <Navigate to="/auth/reset-password" replace />;
  }

  return <>{children}</>;
}
