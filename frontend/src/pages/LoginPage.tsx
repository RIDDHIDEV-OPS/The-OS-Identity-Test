
import { useState } from "react";
import type { FormEvent } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { signIn } from "../services/auth.service";
import { rememberAccount } from "../services/rememberedAccounts.service";
import { supabase } from "../config/supabase";
import "./LoginPage.css";
import {
  getOAuthConsentReturnToFromSearch,
  withOAuthConsentReturnTo,
} from "../utils/oauthContinuation";

export default function LoginPage() {
  const { status } = useAuth();
  const navigate = useNavigate();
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

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (status === "loading") {
    return (
      <main className="identity-login-page">
        <div className="identity-login-grid" aria-hidden="true" />
        <div className="identity-login-loading" role="status">
          <span className="identity-brand-mark" aria-hidden="true">O</span>
          <p>Checking your sign-in status...</p>
        </div>
      </main>
    );
  }

  if (status === "authenticated" && !switchingAccount) {
    return <Navigate to={returnTo ?? "/account"} replace />;
  }

  if (status === "mfa_required" && !switchingAccount) {
    return <Navigate to="/mfa" replace />;
  }

  if (status === "recovery_required" && !switchingAccount) {
    return <Navigate to="/auth/reset-password" replace />;
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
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
          "Unable to sign in. Please check your credentials and try again."
        );
        return;
      }

      setPassword("");
      let rememberWarning = "";

      try {
        rememberAccount(data.session.user);
      } catch {
        rememberWarning =
          "You are signed in, but this browser could not update its remembered accounts.";
      }

      // Check whether additional MFA verification is required
      const { data: assurance, error: assuranceError } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

      if (assuranceError || !assurance) {
        setError(
          "Unable to verify authentication security. Please try again."
        );
        return;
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
      setError("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="identity-login-page">
      <div className="identity-login-grid" aria-hidden="true" />
      <header className="identity-login-header">
        <Link className="identity-brand" to="/" aria-label="The OS Identity home">
          <span className="identity-brand-mark" aria-hidden="true">O</span>
          <span className="identity-brand-name">
            <span>The OS</span>
            <span>IDENTITY</span>
          </span>
        </Link>
        <span className="identity-login-header-label">CENTRAL IDENTITY</span>
      </header>

      <section className="identity-login-layout">
        <div className="identity-login-intro">
          <p className="identity-login-eyebrow">WELCOME BACK TO YOUR ECOSYSTEM</p>
          <h1>
            Welcome back.
            <br />
            <em>Let’s keep going.</em>
          </h1>
          <p className="identity-login-description">
            Sign in once and continue to the connected experiences that make up
            your ecosystem.
          </p>
          <div className="identity-login-note">
            <span aria-hidden="true" />
            Cross-domain sign-in for connected apps
          </div>
        </div>

        <div className="identity-login-card">
          <div className="identity-login-card-heading">
            <p className="identity-login-eyebrow">THE OS IDENTITY</p>
            <h2>Sign in</h2>
            <p>Use your account to continue.</p>
          </div>

          {switchingAccount && status === "authenticated" && (
            <p className="identity-login-switch-notice" role="status">
              Signing in will switch this browser to the account you enter.
            </p>
          )}

          <form className="identity-login-form" onSubmit={handleLogin}>
            <div className="identity-login-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                disabled={loading}
                placeholder="you@example.com"
              />
            </div>

            <div className="identity-login-field">
              <div className="identity-login-label-row">
                <label htmlFor="password">Password</label>
                <Link
                  to={withOAuthConsentReturnTo(
                    switchingAccount
                      ? "/forgot-password?switch_account=1"
                      : "/forgot-password",
                    returnTo
                  )}
                  state={{ email }}
                >
                  Forgot password?
                </Link>
              </div>
              <div className="identity-login-password">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  disabled={loading}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <p className="identity-login-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="identity-login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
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

          <p className="identity-login-create">
            {switchingAccount ? "Switching accounts?" : "New to this identity?"}{" "}
            <Link
              to={withOAuthConsentReturnTo(
                switchingAccount ? "/account-chooser" : "/signup",
                returnTo
              )}
            >
              {switchingAccount ? "Back to account chooser" : "Create account"}
            </Link>
          </p>

          <div className="identity-login-divider">
            <span>Need a hand?</span>
          </div>
          <p className="identity-login-verification">
            Need a verification email?{" "}
            <button
              type="button"
              onClick={() =>
                navigate(
                  withOAuthConsentReturnTo(
                    "/auth/verification-pending",
                    returnTo
                  ),
                  {
                    state: {
                      email: email.trim(),
                      cooldownSeconds: 0,
                    },
                  }
                )
              }
              disabled={!email.trim() || loading}
            >
              Check options
            </button>
          </p>
        </div>
      </section>

      <footer className="identity-login-footer">
        <Link to="/">Back to The OS Identity</Link>
        <span>One sign-in across your connected apps</span>
      </footer>
    </main>
  );
}
