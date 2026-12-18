
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

import {
  supabase,
  isPasswordRecoverySession,
  markPasswordRecoverySession,
  clearPasswordRecoverySession,
} from "../config/supabase";

import { updatePassword } from "../services/auth.service";
import "./ResetPasswordPage.css";
import {
  getOAuthConsentReturnToFromSearch,
  withOAuthConsentReturnTo,
} from "../utils/oauthContinuation";

type RecoveryValidation =
  | { authorized: true }
  | { authorized: false; message: string };

function ResetPasswordShell({ children }: { children: ReactNode }) {
  return (
    <main className="identity-reset-page">
      <div className="identity-reset-grid" aria-hidden="true" />
      <header className="identity-reset-header">
        <div className="identity-reset-brand" aria-label="The OS Identity">
          <span className="identity-reset-brand-mark" aria-hidden="true">
            O
          </span>
          <span className="identity-reset-brand-name">
            <span>The OS</span>
            <span>IDENTITY</span>
          </span>
        </div>
        <span className="identity-reset-header-label">CENTRAL IDENTITY</span>
      </header>

      <section className="identity-reset-layout">
        <div className="identity-reset-intro">
          <p className="identity-reset-eyebrow">ACCOUNT RECOVERY</p>
          <h1>
            A fresh start
            <br />
            <em>for your account.</em>
          </h1>
          <p className="identity-reset-description">
            Choose a new password to return to the connected experiences in
            your ecosystem.
          </p>
          <div className="identity-reset-note">
            <span aria-hidden="true" />
            Secure password recovery
          </div>
        </div>
        <div className="identity-reset-card">{children}</div>
      </section>

      <footer className="identity-reset-footer">
        <span>THE OS IDENTITY</span>
        <span>One sign-in across your connected apps</span>
      </footer>
    </main>
  );
}

export default function ResetPasswordPage() {
  const location = useLocation();
  const returnTo = getOAuthConsentReturnToFromSearch(
    location.search
  );
  const loginPath = withOAuthConsentReturnTo(
    "/login",
    returnTo
  );
  const forgotPasswordPath = withOAuthConsentReturnTo(
    "/forgot-password",
    returnTo
  );

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [logoutWarning, setLogoutWarning] = useState(false);
  const validationPromise =
    useRef<Promise<RecoveryValidation> | null>(null);

  async function validateRecovery(): Promise<RecoveryValidation> {
    let verifiedRecoveryUserId: string | null = null;

    try {
      const params = new URLSearchParams(
        window.location.search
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

        if (!tokenHash || verificationType !== "recovery") {
          return {
            authorized: false,
            message:
              "Invalid or expired recovery session. Please request a new password reset link.",
          };
        }

        const {
          data: verificationData,
          error: verificationError,
        } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: "recovery",
        });

        if (verificationError || !verificationData.session) {
          return {
            authorized: false,
            message:
              "Invalid or expired recovery session. Please request a new password reset link.",
          };
        }

        verifiedRecoveryUserId =
          verificationData.session.user.id;
        markPasswordRecoverySession(
          verifiedRecoveryUserId
        );
      }

      const { data, error: sessionError } =
        await supabase.auth.getSession();
      const recoverySessionValid =
        data.session &&
        (verifiedRecoveryUserId
          ? data.session.user.id === verifiedRecoveryUserId
          : isPasswordRecoverySession(data.session.user.id));

      if (sessionError || !recoverySessionValid) {
        return {
          authorized: false,
          message:
            "Invalid or expired recovery session. Please request a new password reset link.",
        };
      }

      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      const recoveryUserValid =
        userData.user &&
        (verifiedRecoveryUserId
          ? userData.user.id === verifiedRecoveryUserId
          : isPasswordRecoverySession(userData.user.id));

      if (userError || !recoveryUserValid) {
        return {
          authorized: false,
          message: "Unable to verify your recovery session.",
        };
      }

      return { authorized: true };
    } catch {
      return {
        authorized: false,
        message: "Unable to validate the recovery session.",
      };
    }
  }

  useEffect(() => {
    let active = true;

    validationPromise.current ??= validateRecovery();

    void validationPromise.current
      .then((result) => {
        if (!active) return;

        if (result.authorized) {
          setAuthorized(true);
        } else {
          setError(result.message);
        }
      })
      .finally(() => {
        if (active) {
          setChecking(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleReset(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || !authorized) return;

    setError("");

    if (password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: userError } =
        await supabase.auth.getUser();

      if (
        userError ||
        !data.user ||
        !isPasswordRecoverySession(data.user.id)
      ) {
        setAuthorized(false);
        setError("Your recovery session is no longer valid.");
        return;
      }

      const { error: updateError } =
        await updatePassword(password);

      if (updateError) {
        setError(
          "Unable to reset your password. Please request a new recovery link or try again."
        );
        return;
      }

      setPassword("");
      setConfirmPassword("");
      clearPasswordRecoverySession();
      setSuccess(true);

      // Revoke Supabase refresh sessions after recovery.
      try {
        const { error: logoutError } =
          await supabase.auth.signOut({
            scope: "global",
          });

        if (logoutError) {
          setLogoutWarning(true);
        }
      } catch {
        setLogoutWarning(true);
      }

    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <ResetPasswordShell>
        <div className="identity-reset-loading" role="status">
          <span className="identity-reset-spinner" aria-hidden="true" />
          <h2>Validating recovery session</h2>
          <p>Please wait...</p>
        </div>
      </ResetPasswordShell>
    );
  }

  if (success) {
    return (
      <ResetPasswordShell>
        <div className="identity-reset-card-heading">
          <p className="identity-reset-eyebrow">PASSWORD UPDATED</p>
          <span className="identity-reset-success-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="m6 12.5 4 4 8-9"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
          </span>
          <h2>Password reset successful</h2>
          <p>Your password has been updated.</p>
        </div>

        {logoutWarning ? (
          <p className="identity-reset-warning" role="alert">
            Automatic sign-out could not be confirmed. Please sign out of your
            existing sessions.
          </p>
        ) : (
          <p className="identity-reset-success-note" role="status">
            Please sign in using your new password.
          </p>
        )}

        <Link className="identity-reset-action-link" to={loginPath}>
          Return to sign in
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
            <path
              d="M4 10h12m-5-5 5 5-5 5"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.6"
            />
          </svg>
        </Link>
      </ResetPasswordShell>
    );
  }

  if (!authorized) {
    return (
      <ResetPasswordShell>
        <div className="identity-reset-card-heading">
          <p className="identity-reset-eyebrow">RECOVERY LINK</p>
          <h2>Recovery session unavailable</h2>
        </div>

        <p className="identity-reset-error" role="alert">
          {error}
        </p>

        <Link className="identity-reset-submit" to={forgotPasswordPath}>
          Request a new reset link
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
            <path
              d="M4 10h12m-5-5 5 5-5 5"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.6"
            />
          </svg>
        </Link>

        <p className="identity-reset-back">
          <Link to={loginPath}>Return to sign in</Link>
        </p>
      </ResetPasswordShell>
    );
  }

  return (
    <ResetPasswordShell>
      <div className="identity-reset-card-heading">
        <p className="identity-reset-eyebrow">SET A NEW PASSWORD</p>
        <h2>Reset your password</h2>
        <p>Choose a new password for your account.</p>
      </div>

      <form className="identity-reset-form" onSubmit={handleReset}>
        <div className="identity-reset-field">
          <label htmlFor="password">New password</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={12}
            required
            disabled={loading}
            placeholder="At least 12 characters"
          />
          <p>Minimum 12 characters.</p>
        </div>

        <div className="identity-reset-field">
          <label htmlFor="confirmPassword">Confirm new password</label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            disabled={loading}
            placeholder="Enter your new password again"
          />
        </div>

        {error && (
          <p className="identity-reset-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="identity-reset-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Resetting password..." : "Reset password"}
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
    </ResetPasswordShell>
  );
}
