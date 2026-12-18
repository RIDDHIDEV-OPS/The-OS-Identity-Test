import { useState } from "react";
import type { FormEvent } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ArrowRightIcon,
  Button,
  Input,
  SplitLayout,
} from "@os/design-system";
import { useAuth } from "../hooks/useAuth";
import { signUp } from "../services/auth.service";
import {
  getOAuthConsentReturnToFromSearch,
  withOAuthConsentReturnTo,
} from "../utils/oauthContinuation";

export default function SignupPage() {
  const { status, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const createAccountValues = new URLSearchParams(
    location.search
  ).getAll("create_account");
  const creatingNewAccount =
    createAccountValues.length === 1 &&
    createAccountValues[0] === "1";
  const returnTo = getOAuthConsentReturnToFromSearch(
    location.search
  );
  const routeState = location.state as
    | { email?: unknown }
    | null;

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState(
    typeof routeState?.email === "string"
      ? routeState.email
      : ""
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (status === "loading") {
    return (
      <main className="os-page">
        <div className="os-grid-bg" aria-hidden="true" />
        <div className="os-loading-screen" role="status">
          <span
            className="os-brand-mark os-brand-mark--lg"
            aria-hidden="true"
          >
            O
          </span>
          <p>Checking your sign-in status...</p>
        </div>
      </main>
    );
  }

  if (
    creatingNewAccount &&
    status !== "unauthenticated" &&
    user
  ) {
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

  if (status === "authenticated") {
    return <Navigate to={returnTo ?? "/account"} replace />;
  }

  if (status === "mfa_required") {
    return <Navigate to="/mfa" replace />;
  }

  if (status === "recovery_required") {
    return <Navigate to="/auth/reset-password" replace />;
  }

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const normalizedEmail = email.trim();
    const normalizedFirstName = firstName.trim();

    if (!normalizedFirstName) {
      setError("First name is required.");
      return;
    }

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
      const { data: signupData, error: signupError } = await signUp(
        normalizedEmail,
        password,
        firstName.trim(),
        lastName.trim(),
        returnTo
      );

      const duplicateEmailError =
        signupError?.code === "email_exists" ||
        signupError?.code === "user_already_exists";

      if (
        (signupError && !duplicateEmailError) ||
        (!signupError && !signupData.user)
      ) {
        setError(
          "Unable to create your account. Please check your details or try again later."
        );
        return;
      }

      setPassword("");
      setConfirmPassword("");
      navigate(
        withOAuthConsentReturnTo(
          "/auth/verification-pending",
          returnTo
        ),
        {
          replace: true,
          state: { email: normalizedEmail, cooldownSeconds: 60 },
        }
      );
    } catch {
      setError("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SplitLayout
      brandSlot={
        <Link
          className="os-brand"
          to="/"
          aria-label="The OS Identity home"
        >
          <span className="os-brand-mark" aria-hidden="true">
            O
          </span>
          <span className="os-brand-name">
            <span>The OS</span>
            <span>IDENTITY</span>
          </span>
        </Link>
      }
      headerLabel="CENTRAL IDENTITY"
      eyebrow="JOIN YOUR ECOSYSTEM"
      headline="Create your"
      headlineAccent="identity."
      description="One account gives you seamless sign-in across every connected experience in your ecosystem."
      statusNote="Cross-domain sign-in for connected apps"
      footerLeft={<Link to="/">Back to The OS Identity</Link>}
      footerRight="One sign-in across your connected apps"
    >
      <div className="os-card-header">
        <p className="os-eyebrow">THE OS IDENTITY</p>
        <h2 className="os-card-title">Create account</h2>
        <p className="os-card-description">
          One account. Access across The OS.
        </p>
      </div>

      <form className="os-form" onSubmit={handleSignup}>
        <div className="os-field-row">
          <Input
            id="firstName"
            label="First Name *"
            type="text"
            autoComplete="given-name"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            required
            disabled={loading}
            placeholder="Ada"
          />

          <Input
            id="lastName"
            label="Last Name"
            type="text"
            autoComplete="family-name"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            disabled={loading}
            placeholder="Lovelace"
          />
        </div>

        <Input
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          disabled={loading}
          placeholder="you@example.com"
        />

        <Input
          id="password"
          label="Password"
          type="password"
          allowPasswordToggle
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={12}
          required
          disabled={loading}
          placeholder="Create a strong password"
          hint="Minimum 12 characters."
        />

        <Input
          id="confirmPassword"
          label="Confirm password"
          type="password"
          allowPasswordToggle
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) =>
            setConfirmPassword(event.target.value)
          }
          required
          disabled={loading}
          placeholder="Re-enter your password"
        />

        {error && (
          <p className="os-alert os-alert--error" role="alert">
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
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="os-card-meta">
        Already have an account?{" "}
        <Link
          className="os-link"
          to={withOAuthConsentReturnTo("/login", returnTo)}
        >
          Sign in
        </Link>
      </p>
    </SplitLayout>
  );
}
