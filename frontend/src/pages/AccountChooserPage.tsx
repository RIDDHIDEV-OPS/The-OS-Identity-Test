import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRightIcon,
  Badge,
  Button,
  SplitLayout,
} from "@os/design-system";
import { useAuth } from "../hooks/useAuth";
import {
  forgetAccount,
  getRememberedAccounts,
  getSafeAvatarUrl,
  rememberAccount,
} from "../services/rememberedAccounts.service";
import type { RememberedAccount } from "../services/rememberedAccounts.service";
import { identityAccountExists } from "../services/identityAccountLookup.service";
import {
  getOAuthConsentReturnToFromSearch,
  markOAuthConsentAccountChosen,
  withOAuthConsentReturnTo,
} from "../utils/oauthContinuation";

export default function AccountChooserPage() {
  const { status, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = getOAuthConsentReturnToFromSearch(
    location.search
  );
  const oauthReturnTo =
    markOAuthConsentAccountChosen(returnTo);
  const [accounts, setAccounts] = useState<
    RememberedAccount[]
  >(() => {
    try {
      return getRememberedAccounts();
    } catch {
      return [];
    }
  });
  const [storageError, setStorageError] = useState(() => {
    try {
      getRememberedAccounts();
      return "";
    } catch {
      return "Saved accounts could not be loaded from this browser.";
    }
  });
  const [email, setEmail] = useState("");
  const [lookupState, setLookupState] = useState<
    "idle" | "checking" | "not-found" | "error"
  >("idle");

  useEffect(() => {
    if (status !== "authenticated" || !user) return;

    void Promise.resolve().then(() => {
      try {
        setAccounts(rememberAccount(user));
        setStorageError("");
      } catch {
        setStorageError(
          "This browser could not save the account list. You can still continue securely."
        );
      }
    });
  }, [status, user]);

  function continueWithCurrentAccount() {
    if (status !== "authenticated" || !user) return;

    try {
      setAccounts(rememberAccount(user));
      setStorageError("");
    } catch {
      setStorageError(
        "This browser could not save the account list. You can still continue securely."
      );
    }

    navigate(oauthReturnTo ?? "/account", { replace: true });
  }

  function selectRememberedAccount(
    account: RememberedAccount
  ) {
    navigate(
      withOAuthConsentReturnTo(
        "/auth/password",
        oauthReturnTo
      ),
      {
        state: {
          email: account.email,
          displayName: account.displayName,
        },
      }
    );
  }

  async function handleEmailSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const normalizedEmail = email.trim();

    if (!normalizedEmail || lookupState === "checking") return;

    setLookupState("checking");

    try {
      const exists = await identityAccountExists(normalizedEmail);

      if (!exists) {
        setLookupState("not-found");
        return;
      }

      navigate(
        withOAuthConsentReturnTo(
          "/auth/password",
          oauthReturnTo
        ),
        {
          state: { email: normalizedEmail },
        }
      );
    } catch {
      setLookupState("error");
    }
  }

  function handleForgetAccount(userId: string) {
    try {
      setAccounts(forgetAccount(userId));
      setStorageError("");
    } catch {
      setStorageError(
        "This browser could not update the saved account list."
      );
    }
  }

  async function handleCreateAccount(emailToPrefill = "") {
    if (user) {
      try {
        await logout();
      } catch {
        setStorageError(
          "Unable to switch accounts right now. Please try again."
        );
        return;
      }
    }

    navigate(
      withOAuthConsentReturnTo(
        "/signup?create_account=1",
        oauthReturnTo
      ),
      {
        state: emailToPrefill
          ? { email: emailToPrefill }
          : null,
      }
    );
  }

  const rememberedAccounts = accounts.filter(
    (account) => account.userId !== user?.id
  );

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
      eyebrow="ACCOUNT CHOOSER"
      headline="Pick your"
      headlineAccent="identity."
      description="Continue with an account remembered on this device, enter another email, or create a new identity for your ecosystem."
      statusNote="Cross-domain sign-in for connected apps"
      footerLeft={<Link to="/">Back to The OS Identity</Link>}
      footerRight="One sign-in across your connected apps"
    >
      <div className="os-card-header">
        <p className="os-eyebrow">THE OS IDENTITY</p>
        <h2 className="os-card-title">Sign in to your account</h2>
        <p className="os-card-description">
          Choose a profile or enter your email to continue.
        </p>
      </div>

      {storageError && (
        <p
          className="os-alert os-alert--error"
          role="status"
          style={{ marginTop: "18px" }}
        >
          {storageError}
        </p>
      )}

      <form
        className="os-form"
        onSubmit={handleEmailSubmit}
      >
        <div className="os-field">
          <label className="os-label" htmlFor="account-email">
            Email address
          </label>
          <div className="os-inline-input-row">
            <input
              id="account-email"
              className="os-input"
              type="email"
              autoComplete="username"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setLookupState("idle");
              }}
              required
              disabled={lookupState === "checking"}
            />
            <Button
              type="submit"
              variant="primary"
              className="os-inline-input-submit"
              aria-label={
                lookupState === "checking"
                  ? "Checking email"
                  : "Continue with email"
              }
              disabled={!email.trim() || lookupState === "checking"}
              icon={<ArrowRightIcon />}
            />
          </div>
        </div>

        {lookupState === "checking" && (
          <p className="os-field-hint" role="status">
            Checking your email...
          </p>
        )}

        {lookupState === "not-found" && (
          <div
            className="os-alert os-alert--info"
            role="status"
            style={{ display: "grid", gap: "10px" }}
          >
            <p>
              We couldn't continue with that email. Check it or
              create a new account.
            </p>
            <Button
              variant="secondary"
              size="md"
              fullWidth
              onClick={() => void handleCreateAccount(email.trim())}
            >
              Create a new account
            </Button>
          </div>
        )}

        {lookupState === "error" && (
          <p className="os-alert os-alert--error" role="alert">
            We couldn't check this email right now. Please try
            again.
          </p>
        )}
      </form>

      <div style={{ marginTop: "14px" }}>
        <Button
          variant="secondary"
          fullWidth
          onClick={() => void handleCreateAccount()}
        >
          Create a new account
        </Button>
      </div>

      <div
        className="os-divider"
        aria-hidden="true"
        style={{ margin: "18px 0 0" }}
      >
        <span>or</span>
      </div>

      {(status === "authenticated" && user?.email) ||
      rememberedAccounts.length > 0 ? (
        <ul className="os-account-list">
          {status === "authenticated" && user?.email && (
            <li className="os-account-item">
              <button
                className="os-account-btn"
                type="button"
                onClick={continueWithCurrentAccount}
              >
                <span className="os-account-avatar" aria-hidden="true">
                  {getSafeAvatarUrl(user.user_metadata.avatar_url) ? (
                    <img
                      src={getSafeAvatarUrl(user.user_metadata.avatar_url)}
                      alt=""
                    />
                  ) : (
                    user.email.charAt(0).toUpperCase()
                  )}
                </span>
                <span className="os-account-copy">
                  <strong>
                    {user.user_metadata.first_name
                      ? `${user.user_metadata.first_name} ${user.user_metadata.last_name ?? ""}`.trim()
                      : user.email}
                  </strong>
                  <span>{user.email}</span>
                </span>
                <Badge tone="primary">Already signed in</Badge>
              </button>
            </li>
          )}

          {rememberedAccounts.map((account) => (
            <li className="os-account-item" key={account.userId}>
              <button
                className="os-account-btn"
                type="button"
                onClick={() => selectRememberedAccount(account)}
              >
                <span className="os-account-avatar" aria-hidden="true">
                  {account.avatarUrl ? (
                    <img src={account.avatarUrl} alt="" />
                  ) : (
                    account.displayName.charAt(0).toUpperCase()
                  )}
                </span>
                <span className="os-account-copy">
                  <strong>{account.displayName}</strong>
                  <span>{account.email}</span>
                </span>
                <Badge>Signed out</Badge>
              </button>
              <button
                className="os-account-forget"
                type="button"
                onClick={() => handleForgetAccount(account.userId)}
                aria-label={`Remove ${account.email} from this device`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p
          className="os-alert os-alert--muted"
          style={{ marginTop: "14px", textAlign: "center" }}
        >
          No accounts are remembered on this device.
        </p>
      )}
    </SplitLayout>
  );
}
