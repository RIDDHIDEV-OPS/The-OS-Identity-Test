
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { requestPasswordReset } from "../services/auth.service";
import { rememberAccount } from "../services/rememberedAccounts.service";
import {
  getConnectedApps,
  getSafeAppUrl,
} from "../services/connectedApps.service";
import type { ConnectedApp } from "../services/connectedApps.service";
import "./AccountPage.css";

function formatDate(value?: string | null): string {
  if (!value) return "Unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return date.toLocaleString();
}

function getConnectedAppDisplayName(name: string): string {
  const appName = name
    .replace(/\s*[—–-]\s*Supabase Auth\s*$/i, "")
    .trim();

  return appName || name;
}

export default function AccountPage() {
  const location = useLocation();
  const {
    user,
    session,
    status,
    currentLevel,
    nextLevel,
    logout,
  } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const routeState = location.state as
    | { rememberAccountWarning?: unknown }
    | null;
  const rememberAccountWarning =
    typeof routeState?.rememberAccountWarning === "string"
      ? routeState.rememberAccountWarning
      : "";
  const [accountStorageWarning, setAccountStorageWarning] =
    useState("");
  const [requestingPasswordReset, setRequestingPasswordReset] =
    useState(false);
  const [passwordResetError, setPasswordResetError] =
    useState("");
  const [passwordResetSent, setPasswordResetSent] =
    useState(false);
  const [connectedAppsResult, setConnectedAppsResult] =
    useState<{
      accessToken: string;
      apps: ConnectedApp[] | null;
      error: string;
    } | null>(null);

  useEffect(() => {
    if (status !== "authenticated" || !user) return;

    void Promise.resolve().then(() => {
      try {
        rememberAccount(user);
        setAccountStorageWarning("");
      } catch {
        setAccountStorageWarning(
          "This browser could not save this account for the chooser."
        );
      }
    });
  }, [status, user]);

  useEffect(() => {
    let active = true;

    const accessToken =
      status === "authenticated"
        ? session?.access_token
        : null;

    if (!accessToken) {
      return () => {
        active = false;
      };
    }

    void getConnectedApps(accessToken)
      .then((apps) => {
        if (active) {
          setConnectedAppsResult({
            accessToken,
            apps,
            error: "",
          });
        }
      })
      .catch(() => {
        if (active) {
          setConnectedAppsResult({
            accessToken,
            apps: null,
            error:
              "Unable to load connected apps. Please try again later.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [session?.access_token, status]);

  const connectedAppsLoading =
    status === "authenticated" &&
    Boolean(session?.access_token) &&
    connectedAppsResult?.accessToken !== session?.access_token;
  const connectedAppsError =
    session?.access_token &&
    connectedAppsResult?.accessToken === session.access_token
      ? connectedAppsResult.error
      : "";
  const connectedApps =
    session?.access_token &&
    connectedAppsResult?.accessToken === session.access_token
      ? connectedAppsResult.apps
      : null;

  async function handleLogout() {
    if (loggingOut) return;

    setError("");
    setLoggingOut(true);

    try {
      await logout();
    } catch {
      setError(
        "Unable to sign out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  }

  async function handlePasswordResetRequest() {
    if (requestingPasswordReset) return;

    const email = user?.email?.trim();

    if (!email) {
      setPasswordResetError(
        "No email address is associated with this account."
      );
      return;
    }

    setPasswordResetError("");
    setPasswordResetSent(false);
    setRequestingPasswordReset(true);

    try {
      const { error: resetError } =
        await requestPasswordReset(email);

      if (resetError) {
        setPasswordResetError(
          "Unable to send a password reset link. Please try again later."
        );
        return;
      }

      setPasswordResetSent(true);
    } catch {
      setPasswordResetError(
        "Unable to send a password reset link. Please try again later."
      );
    } finally {
      setRequestingPasswordReset(false);
    }
  }

  if (
    status !== "authenticated" ||
    !user ||
    !session
  ) {
    return (
      <main className="identity-account-page">
        <h1>The OS — Identity</h1>
        <p>Account information is unavailable.</p>
      </main>
    );
  }

  const mfaEnrolled = nextLevel === "aal2";
  const mfaVerified = currentLevel === "aal2";

  const sessionExpiry = session.expires_at
    ? formatDate(
        new Date(
          session.expires_at * 1000
        ).toISOString()
      )
    : "Unavailable";

  return (
    <main className="identity-account-page">
      <h1>The OS — Identity</h1>
      <h2>Your account</h2>

      <p>Manage your central identity.</p>
      {(rememberAccountWarning || accountStorageWarning) && (
        <p role="status">
          {rememberAccountWarning || accountStorageWarning}
        </p>
      )}

      <hr />

      <section>
        <h2>Personal identity</h2>

        <p>
          <strong>Identity ID:</strong>{" "}
          {user.id}
        </p>

        <p>
          <strong>Email address:</strong>{" "}
          {user.email || "Unavailable"}
        </p>

        <p>
          <strong>Email verification:</strong>{" "}
          {user.email_confirmed_at
            ? "Verified"
            : "Not verified"}
        </p>

        <p>
          <strong>Account created:</strong>{" "}
          {formatDate(user.created_at)}
        </p>

        <p>
          <strong>Last sign-in:</strong>{" "}
          {formatDate(user.last_sign_in_at)}
        </p>

        {passwordResetError && (
          <p role="alert" style={{ color: "red" }}>
            {passwordResetError}
          </p>
        )}

        {passwordResetSent && (
          <p role="status">
            A password reset link was sent to {user.email}.
            Open it to choose a new password. You will need
            to sign in again after resetting it.
          </p>
        )}

        <p className="identity-account-password-reset-action">
          <button
            type="button"
            className="identity-account-link-button"
            onClick={() => void handlePasswordResetRequest()}
            disabled={requestingPasswordReset}
          >
            {requestingPasswordReset
              ? "Sending reset link..."
              : passwordResetSent
                ? "Send another reset link"
                : "Reset password via email"}
          </button>
        </p>
      </section>

      <hr />

      <section>
        <h2>Authentication and security</h2>

        <p>
          <strong>Authentication status:</strong>{" "}
          Authenticated
        </p>

        <p>
          <strong>Current assurance level:</strong>{" "}
          {currentLevel || "Unavailable"}
        </p>

        <p>
          <strong>Next assurance level:</strong>{" "}
          {nextLevel || "Unavailable"}
        </p>

        <p>
          <strong>MFA enrollment:</strong>{" "}
          {mfaEnrolled
            ? "Enrolled"
            : "Not enrolled"}
        </p>

        <p>
          <strong>MFA verification:</strong>{" "}
          {mfaVerified
            ? "Verified"
            : "Not verified"}
        </p>

        <p>
          <Link to="/consent?mode=manage">
            Manage consent preferences
          </Link>
        </p>
      </section>

      <hr />

      <section>
        <div className="identity-account-section-heading">
          <h2>Session information</h2>

          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={loggingOut}
          >
            {loggingOut
              ? "Signing out..."
              : "Sign out of current session"}
          </button>
        </div>

        <p>
          <strong>Current browser session:</strong>{" "}
          Active
        </p>

        <p>
          <strong>Access token expires:</strong>{" "}
          {sessionExpiry}
        </p>

        <p>
          <strong>Session refresh:</strong>{" "}
          Automatically managed
        </p>
        {error && <p role="alert">{error}</p>}
      </section>

      <hr />

      <section>
        <h2>Connected Ecosystem</h2>

        {connectedAppsLoading && (
          <p role="status">Loading connected apps...</p>
        )}

        {connectedAppsError && (
          <p role="alert">{connectedAppsError}</p>
        )}

        {!connectedAppsLoading &&
          !connectedAppsError &&
          connectedApps?.length === 0 && (
            <p>
              No apps have been connected to your identity yet.
            </p>
          )}

        {!connectedAppsLoading &&
          !connectedAppsError &&
          connectedApps &&
          connectedApps.length > 0 && (
            <div className="identity-connected-app-table-wrap">
              <table className="identity-connected-app-table">
                <thead>
                  <tr>
                    <th scope="col">App</th>
                    <th scope="col">Authorized</th>
                    <th scope="col">Permissions</th>
                    <th scope="col">Ecosystem Connection Status</th>
                    <th scope="col">Session Presence</th>
                  </tr>
                </thead>
                <tbody>
                  {connectedApps.map((app) => {
                    const safeAppUrl = getSafeAppUrl(app.client_uri);
                    const appName = getConnectedAppDisplayName(
                      app.client_name
                    );

                    return (
                      <tr key={app.client_id}>
                        <th scope="row">
                          {safeAppUrl ? (
                            <a
                              href={safeAppUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {appName}
                            </a>
                          ) : (
                            <strong>{appName}</strong>
                          )}
                        </th>
                        <td>{formatDate(app.granted_at)}</td>
                        <td>
                          {app.scopes
                            .split(/\s+/)
                            .filter(Boolean)
                            .join(", ")}
                        </td>
                        <td>
                          <span
                            className={`identity-connected-app-status ${
                              app.revoked_at
                                ? "is-disconnected"
                                : "is-connected"
                            }`}
                          >
                            {app.revoked_at
                              ? "Disconnected"
                              : "Connected"}
                          </span>
                        </td>
                        <td>
                          <span
                              className={`identity-connected-app-status is-session-${app.session_state}`}
                          >
                              {app.session_state === "active"
                                ? "Active"
                                : app.session_state === "idle"
                                  ? "Idle"
                                  : "Offline"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
      </section>
    </main>
  );
}
