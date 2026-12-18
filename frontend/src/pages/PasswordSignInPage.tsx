import { useState } from "react";
import type { FormEvent } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  Button,
  Input,
  LoadingScreen,
  SplitLayout,
} from "@os/design-system";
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (status === "loading") {
    return <LoadingScreen message="Checking your sign-in status..." />;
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
          "You are signed in, but this browser could not update its remembered accounts.";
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
      eyebrow="PASSWORD VERIFICATION"
      headline="Welcome"
      headlineAccent="back."
      description="Enter your password to confirm your identity and continue to your connected apps."
      statusNote="Cross-domain sign-in for connected apps"
      footerLeft={<Link to="/">Back to The OS Identity</Link>}
      footerRight="One sign-in across your connected apps"
    >
      <div className="os-card-header">
        <p className="os-eyebrow">THE OS IDENTITY</p>
        <h2 className="os-card-title">Welcome back</h2>
        <p className="os-card-description">
          {hasSeparateDisplayName ? (
            <>
              Signing in as <strong>{displayName}</strong> ({email})
            </>
          ) : (
            <>
              Enter the password for <strong>{email}</strong>.
            </>
          )}
        </p>
      </div>

      {status === "authenticated" && (
        <p
          className="os-alert os-alert--info"
          role="status"
          style={{ marginTop: "18px" }}
        >
          Signing in will switch this browser to this account.
        </p>
      )}

      <form className="os-form" onSubmit={handleSubmit}>
        <Input
          id="account-password"
          label="Password"
          type="password"
          allowPasswordToggle
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          disabled={loading}
          placeholder="Enter your password"
          labelAction={
            <Link
              className="os-link"
              to={withOAuthConsentReturnTo(
                "/forgot-password?switch_account=1",
                returnTo
              )}
              state={{ email }}
            >
              Forgot password?
            </Link>
          }
        />

        {error && (
          <p role="alert" className="os-alert os-alert--error">
            {error}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          fullWidth
          disabled={loading}
          icon={!loading ? <ArrowRightIcon /> : undefined}
        >
          {loading ? "Signing in..." : "Continue"}
        </Button>
      </form>

      <p className="os-card-meta">
        <Link
          className="os-link os-back-link"
          to={withOAuthConsentReturnTo("/account-chooser", returnTo)}
        >
          <ArrowLeftIcon />
          Back to account chooser
        </Link>
      </p>
    </SplitLayout>
  );
}
