import { useState } from "react";
import type { FormEvent } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../config/supabase";
import { signIn } from "../services/auth.service";
import { rememberAccount } from "../services/rememberedAccounts.service";
import {
  getOAuthConsentReturnToFromSearch,
  withOAuthConsentReturnTo,
} from "../utils/oauthContinuation";

interface SelectedAccountState {
  email?: unknown;
  displayName?: unknown;
}

export default function PasswordSignInPage() {
  const { status } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = getOAuthConsentReturnToFromSearch(
    location.search
  );
  const accountState =
    location.state as SelectedAccountState | null;
  const email =
    typeof accountState?.email === "string"
      ? accountState.email
      : "";
  const displayName =
    typeof accountState?.displayName === "string"
      ? accountState.displayName
      : email;
  const hasSeparateDisplayName =
    displayName.length > 0 && displayName !== email;
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (status === "loading") {
    return (
      <main className="account-chooser">
        <p role="status">Checking your sign-in status...</p>
      </main>
    );
  }

  if (status === "authenticated" && !email) {
    return (
      <Navigate
        to={returnTo ?? "/account"}
        replace
      />
    );
  }

  if (!email) {
    return (
      <Navigate
        to={withOAuthConsentReturnTo(
          "/account-chooser",
          returnTo
        )}
        replace
      />
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const { data, error: loginError } = await signIn(
        email,
        password
      );

      if (loginError || !data.session) {
        setError(
          "Unable to sign in. Check your password or reset it to continue."
        );
        return;
      }

      setPassword("");
      const { data: assurance, error: assuranceError } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

      if (assuranceError || !assurance) {
        setError(
          "Unable to verify authentication security. Please try again."
        );
        return;
      }

      let rememberWarning = "";

      try {
        rememberAccount(data.session.user);
      } catch {
        rememberWarning =
          "You are signed in, but this browser could not update its remembered accounts."
      }

      if (
        assurance.nextLevel === "aal2" &&
        assurance.currentLevel !== "aal2"
      ) {
        navigate(
          withOAuthConsentReturnTo("/mfa", returnTo),
          {
            replace: true,
            state: rememberWarning
              ? { rememberAccountWarning: rememberWarning }
              : null,
          }
        );
        return;
      }

      navigate(returnTo ?? "/account", {
        replace: true,
        state: rememberWarning
          ? { rememberAccountWarning: rememberWarning }
          : null,
      });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="account-chooser">
      <div className="account-chooser-brand">The OS Identity</div>
      <h1>Welcome back</h1>
      <p className="account-selected-identity">
        {hasSeparateDisplayName ? (
          <>
            Signing in as <strong>{displayName}</strong>
            <br />
            {email}
          </>
        ) : (
          <>
            Enter the password for <strong>{email}</strong>.
          </>
        )}
      </p>

      {status === "authenticated" && (
        <p className="account-switch-notice" role="status">
          Signing in will switch this browser to this account.
        </p>
      )}

      <form className="account-password-form" onSubmit={handleSubmit}>
        <label htmlFor="account-password">Password</label>
        <div className="account-password-field">
          <input
            id="account-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            disabled={loading}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        {error && <p role="alert" className="account-error">{error}</p>}

        <button
          className="account-primary-action"
          type="submit"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Continue"}
        </button>
      </form>

      <div className="account-chooser-actions">
        <Link
          className="account-secondary-action"
          to={withOAuthConsentReturnTo(
            "/forgot-password?switch_account=1",
            returnTo
          )}
          state={{ email }}
        >
          Forgot password?
        </Link>
        <Link
          className="account-secondary-action"
          to={withOAuthConsentReturnTo(
            "/account-chooser",
            returnTo
          )}
        >
          Back to account chooser
        </Link>
      </div>
    </main>
  );
}
