
import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  Link,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { requestPasswordReset } from "../services/auth.service";
import "./ForgotPasswordPage.css";
import {
  getOAuthConsentReturnToFromSearch,
  withOAuthConsentReturnTo,
} from "../utils/oauthContinuation";

function RecoveryShell({ children }: { children: ReactNode }) {
  return (
    <main className="identity-recovery-page">
      <div className="identity-recovery-grid" aria-hidden="true" />
      <header className="identity-recovery-header">
        <div className="identity-recovery-brand" aria-label="The OS Identity">
          <span className="identity-recovery-brand-mark" aria-hidden="true">
            O
          </span>
          <span className="identity-recovery-brand-name">
            <span>The OS</span>
            <span>IDENTITY</span>
          </span>
        </div>
        <span className="identity-recovery-header-label">
          CENTRAL IDENTITY
        </span>
      </header>

      <section className="identity-recovery-layout">
        <div className="identity-recovery-intro">
          <p className="identity-recovery-eyebrow">ACCOUNT RECOVERY</p>
          <h1>
            A way back
            <br />
            <em>to your account.</em>
          </h1>
          <p className="identity-recovery-description">
            Get a secure reset link and continue to the connected experiences
            in your ecosystem.
          </p>
          <div className="identity-recovery-note">
            <span aria-hidden="true" />
            Password reset for The OS Identity
          </div>
        </div>
        <div className="identity-recovery-card">{children}</div>
      </section>

      <footer className="identity-recovery-footer">
        <span>THE OS IDENTITY</span>
        <span>One sign-in across your connected apps</span>
      </footer>
    </main>
  );
}

export default function ForgotPasswordPage() {
  const { status } = useAuth();
  const location = useLocation();
  const switchAccountValues = new URLSearchParams(
    location.search
  ).getAll("switch_account");
  const switchingAccount =
    switchAccountValues.length === 1 &&
    switchAccountValues[0] === "1";
  const returnTo = getOAuthConsentReturnToFromSearch(
    location.search
  );
  const routeState = location.state as
    | { email?: unknown }
    | null;
  const [email, setEmail] = useState(
    typeof routeState?.email === "string"
      ? routeState.email
      : ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (status === "loading") {
    return (
      <RecoveryShell>
        <div className="identity-recovery-loading" role="status">
          <span className="identity-recovery-spinner" aria-hidden="true" />
          <p>Checking your sign-in status...</p>
        </div>
      </RecoveryShell>
    );
  }

  if (status === "authenticated" && !switchingAccount) {
    return <Navigate to="/account" replace />;
  }

  if (status === "mfa_required" && !switchingAccount) {
    return <Navigate to="/mfa" replace />;
  }

  if (status === "recovery_required" && !switchingAccount) {
    return <Navigate to="/auth/reset-password" replace />;
  }

  async function handlePasswordReset(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const { error: resetError } =
        await requestPasswordReset(email, returnTo);

      if (resetError) {
        setError(
          "Unable to process your request. Please try again later."
        );
        return;
      }

      setSuccess(true);

    } catch {
      setError(
        "Something went wrong. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <RecoveryShell>
        <div className="identity-recovery-card-heading">
          <p className="identity-recovery-eyebrow">NEXT STEP</p>
          <span className="identity-recovery-mail-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M4 6.75h16v10.5H4zM4.5 7.25l7.5 6 7.5-6"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
              />
            </svg>
          </span>
          <h2>Check your email</h2>
          <p>
            If an account exists for this email address, you will receive
            password reset instructions.
          </p>
        </div>

        <div className="identity-recovery-success-note" role="status">
          Please check your inbox and spam folder for the reset link.
        </div>

        <Link
          className="identity-recovery-back-link"
          to={withOAuthConsentReturnTo("/account-chooser", returnTo)}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
            <path
              d="M16 10H4m5 5-5-5 5-5"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
            />
          </svg>
          Return to sign in
        </Link>
      </RecoveryShell>
    );
  }

  return (
    <RecoveryShell>
      <div className="identity-recovery-card-heading">
        <p className="identity-recovery-eyebrow">RESET YOUR PASSWORD</p>
        <h2>Forgot your password?</h2>
        <p>
          Enter your registered email address and we’ll send instructions to
          reset your password.
        </p>
      </div>

      <form
        className="identity-recovery-form"
        onSubmit={handlePasswordReset}
      >
        <div className="identity-recovery-field">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            disabled={loading}
            placeholder="you@example.com"
          />
        </div>

        {error && (
          <p className="identity-recovery-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="identity-recovery-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Sending reset link..." : "Send reset link"}
          {!loading && (
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
              <path
                d="M4 10h12m-5-5 5 5-5 5"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.6"
              />
            </svg>
          )}
        </button>
      </form>

      <p className="identity-recovery-back">
        <Link
          to={withOAuthConsentReturnTo("/account-chooser", returnTo)}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
            <path
              d="M16 10H4m5 5-5-5 5-5"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
            />
          </svg>
          Back to account chooser
        </Link>
      </p>
    </RecoveryShell>
  );
}
