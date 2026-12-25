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
        <h1 className="os-account-section-title">Sessions &amp; devices</h1>
      </div>

      <section className="os-settings-card" aria-label="Current session">
        <div className="os-settings-row os-settings-row--split">
          <div className="os-settings-row-copy">
            <p className="os-settings-row-title">Current browser session</p>
            <p className="os-settings-row-desc">{describeCurrentBrowser()}</p>
          </div>
          <div className="os-settings-row-control">
            <Badge tone="success">Active</Badge>
          </div>
        </div>

        <div className="os-settings-row os-settings-row--split os-settings-row--wrap">
          <div className="os-settings-row-copy">
            <p className="os-settings-row-title">Access token expiration</p>
            <p className="os-settings-row-desc">
              Session refresh is automatically managed
            </p>
          </div>
          <span className="os-settings-row-value">{sessionExpiry}</span>
        </div>

        <div className="os-settings-footer os-settings-footer--between">
          <div className="os-settings-status">
            {sessionError && (
              <p className="os-alert os-alert--error" role="alert">
                {sessionError}
              </p>
            )}
          </div>

          <div className="os-account-panel-actions">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => void handleGlobalSignOut()}
              disabled={loggingOutAll || loggingOutCurrent}
            >
              {loggingOutAll
                ? "Signing out..."
                : "Sign out of all devices"}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => void handleCurrentSignOut()}
              disabled={loggingOutCurrent || loggingOutAll}
            >
              {loggingOutCurrent
                ? "Signing out..."
                : "Sign out of current session"}
            </Button>
          </div>
        </div>
      </section>

      <section className="os-settings-card" aria-label="Remembered profiles">
        <div className="os-settings-row os-settings-row--split os-settings-row--wrap">
          <div className="os-settings-row-copy">
            <p className="os-settings-row-title">
              Remembered profiles on this device
            </p>
            <p className="os-settings-row-desc">
              Accounts saved in this browser&apos;s quick account chooser
            </p>
          </div>
          <div className="os-settings-row-control">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => navigate("/account-chooser?switch_account=1")}
            >
              Switch / Add
            </Button>
          </div>
        </div>

        {accounts.length === 0 ? (
          <div className="os-settings-row">
            <p className="os-settings-row-desc">
              No profiles are saved on this browser yet.
            </p>
          </div>
        ) : (
          accounts.map((account) => {
            const isCurrent = account.userId === user.id;

            return (
              <div
                key={account.userId}
                className="os-settings-row os-settings-row--split os-settings-row--wrap"
              >
                <div className="os-account-photo-lead">
                  <span className="os-account-avatar" aria-hidden="true">
                    {account.avatarUrl ? (
                      <img src={account.avatarUrl} alt="" />
                    ) : (
                      account.displayName.charAt(0).toUpperCase()
                    )}
                  </span>
                  <div className="os-settings-row-copy">
                    <p className="os-settings-row-title">
                      {account.displayName}
                    </p>
                    <p className="os-settings-row-desc">{account.email}</p>
                  </div>
                </div>

                <div className="os-settings-row-control">
                  <Badge tone={isCurrent ? "primary" : "neutral"}>
                    {isCurrent ? "Current" : "Saved"}
                  </Badge>
                  {!isCurrent && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleRemoveRemembered(account.userId)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
