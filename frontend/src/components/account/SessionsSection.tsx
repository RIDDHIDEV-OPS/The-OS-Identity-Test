import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Session, User } from "@supabase/supabase-js";
import { Badge, Button } from "@os/design-system";
import { signOutAllDevices } from "../../services/auth.service";
import {
  forgetAccount,
  getRememberedAccounts,
} from "../../services/rememberedAccounts.service";
import type { RememberedAccount } from "../../services/rememberedAccounts.service";
import {
  describeCurrentBrowser,
  formatAccountDate,
} from "./accountTypes";
import type { TimeDisplayMode } from "./accountTypes";

interface SessionsSectionProps {
  user: User;
  session: Session;
  timeMode: TimeDisplayMode;
  onLogoutCurrent: () => Promise<void>;
}

export function SessionsSection({
  user,
  session,
  timeMode,
  onLogoutCurrent,
}: SessionsSectionProps) {
  const navigate = useNavigate();
  const [loggingOutCurrent, setLoggingOutCurrent] = useState(false);
  const [loggingOutAll, setLoggingOutAll] = useState(false);
  const [sessionError, setSessionError] = useState("");
  const [accounts, setAccounts] = useState<RememberedAccount[]>(() => {
    try {
      return getRememberedAccounts();
    } catch {
      return [];
    }
  });

  const sessionExpiry = session.expires_at
    ? formatAccountDate(
        new Date(session.expires_at * 1000).toISOString(),
        timeMode
      )
    : "Unavailable";

  async function handleCurrentSignOut() {
    if (loggingOutCurrent || loggingOutAll) return;
    setSessionError("");
    setLoggingOutCurrent(true);
    try {
      await onLogoutCurrent();
    } catch {
      setSessionError("Unable to sign out of this session. Please try again.");
      setLoggingOutCurrent(false);
    }
  }

  async function handleGlobalSignOut() {
    if (loggingOutAll || loggingOutCurrent) return;
    setSessionError("");
    setLoggingOutAll(true);
    try {
      const { error } = await signOutAllDevices();
      if (error) {
        setSessionError("Unable to sign out of all devices. Please try again.");
        setLoggingOutAll(false);
      }
    } catch {
      setSessionError("Unable to sign out of all devices. Please try again.");
      setLoggingOutAll(false);
    }
  }

  function handleRemoveRemembered(userId: string) {
    try {
      setAccounts(forgetAccount(userId));
    } catch {
      setSessionError("Could not update remembered profiles on this browser.");
    }
  }

  return (
    <div className="os-account-section-stack">
      <div className="os-account-section-head">
        <div>
          <p className="os-eyebrow">SESSIONS &amp; DEVICES</p>
          <h1 className="os-account-section-title">Your active sessions</h1>
          <p className="os-account-section-subtitle">
            Inspect your current browser session, sign out across all devices,
            and manage profiles remembered on this browser.
          </p>
        </div>
      </div>

      {sessionError && (
        <p className="os-alert os-alert--error" role="alert">
          {sessionError}
        </p>
      )}

      <div className="os-account-cards-grid">
        <article className="os-card os-account-panel">
          <div className="os-card-header">
            <div className="os-account-row-between">
              <h2 className="os-account-panel-title">Current browser session</h2>
              <Badge tone="success">Active</Badge>
            </div>
            <p className="os-card-description">{describeCurrentBrowser()}</p>
          </div>

          <dl className="os-account-dl">
            <div>
              <dt>Access token expires</dt>
              <dd>{sessionExpiry}</dd>
            </div>
            <div>
              <dt>Session refresh</dt>
              <dd>Automatically managed</dd>
            </div>
          </dl>

          <div className="os-account-panel-actions" style={{ marginTop: "18px" }}>
            <Button
              variant="primary"
              size="md"
              onClick={() => void handleCurrentSignOut()}
              disabled={loggingOutCurrent || loggingOutAll}
            >
              {loggingOutCurrent
                ? "Signing out..."
                : "Sign out of current session"}
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => void handleGlobalSignOut()}
              disabled={loggingOutAll || loggingOutCurrent}
            >
              {loggingOutAll
                ? "Signing out everywhere..."
                : "Sign out of all devices"}
            </Button>
          </div>
        </article>

        <article className="os-card os-account-panel">
          <div className="os-card-header">
            <div className="os-account-row-between">
              <h2 className="os-account-panel-title">
                Remembered profiles on this device
              </h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate("/account-chooser?switch_account=1")}
              >
                Switch / Add
              </Button>
            </div>
            <p className="os-card-description">
              Accounts saved in this browser&apos;s quick account chooser.
            </p>
          </div>

          {accounts.length === 0 ? (
            <p className="os-field-hint" style={{ marginTop: "16px" }}>
              No profiles are saved on this browser yet.
            </p>
          ) : (
            <ul className="os-account-list" style={{ maxHeight: "none" }}>
              {accounts.map((account) => {
                const isCurrent = account.userId === user.id;

                return (
                  <li className="os-account-item" key={account.userId}>
                    <div className="os-account-btn" style={{ cursor: "default" }}>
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
                      <Badge tone={isCurrent ? "primary" : "neutral"}>
                        {isCurrent ? "Current" : "Saved"}
                      </Badge>
                    </div>
                    {!isCurrent && (
                      <button
                        type="button"
                        className="os-account-forget"
                        onClick={() => handleRemoveRemembered(account.userId)}
                      >
                        Remove
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </div>
    </div>
  );
}
