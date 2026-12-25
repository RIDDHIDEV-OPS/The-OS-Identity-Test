import { useState } from "react";
import type { FormEvent } from "react";
import { Button, Input } from "@os/design-system";
import {
  requestPasswordReset,
  updatePassword,
} from "../../services/auth.service";

interface PasswordSectionProps {
  email: string;
}

export function PasswordSection({ email }: PasswordSectionProps) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState("");

  const [sendingReset, setSendingReset] = useState(false);
  const [resetError, setResetError] = useState("");
  const [resetSent, setResetSent] = useState(false);

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (updating) return;

    if (newPassword.length < 12) {
      setUpdateError("Password must be at least 12 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setUpdateError("Passwords do not match.");
      return;
    }

    setUpdateError("");
    setUpdateSuccess("");
    setUpdating(true);

    try {
      const { error } = await updatePassword(newPassword);
      if (error) {
        setUpdateError(
          error.message || "Unable to update your password right now."
        );
        return;
      }

      setNewPassword("");
      setConfirmPassword("");
      setUpdateSuccess("Your password has been updated.");
    } catch {
      setUpdateError("Unable to update your password right now.");
    } finally {
      setUpdating(false);
    }
  }

  async function handleSendResetEmail() {
    if (sendingReset || !email) return;

    setResetError("");
    setResetSent(false);
    setSendingReset(true);

    try {
      const { error } = await requestPasswordReset(email);
      if (error) {
        setResetError(
          "Unable to send a password reset link. Please try again later."
        );
        return;
      }
      setResetSent(true);
    } catch {
      setResetError(
        "Unable to send a password reset link. Please try again later."
      );
    } finally {
      setSendingReset(false);
    }
  }

  return (
    <div className="os-account-section-stack">
      <div className="os-account-section-head">
        <h1 className="os-account-section-title">Password</h1>
      </div>

      <form className="os-settings-card" onSubmit={handleChangePassword}>
        <div className="os-settings-row os-settings-row--field">
          <Input
            id="account-new-password"
            label="New password"
            type="password"
            allowPasswordToggle
            autoComplete="new-password"
            minLength={12}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder="Enter new password"
            hint="Minimum 12 characters that you do not reuse elsewhere."
            disabled={updating}
            required
          />
        </div>

        <div className="os-settings-row os-settings-row--field">
          <Input
            id="account-confirm-password"
            label="Confirm new password"
            type="password"
            allowPasswordToggle
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Re-enter new password"
            disabled={updating}
            required
          />
        </div>

        <div className="os-settings-footer os-settings-footer--between">
          <div className="os-settings-status">
            {updateError && (
              <p className="os-alert os-alert--error" role="alert">
                {updateError}
              </p>
            )}
            {updateSuccess && (
              <p className="os-alert os-alert--info" role="status">
                {updateSuccess}
              </p>
            )}
          </div>

          <Button type="submit" variant="primary" size="md" disabled={updating}>
            {updating ? "Updating..." : "Update password"}
          </Button>
        </div>
      </form>

      <section className="os-settings-card" aria-label="Reset via email">
        <div className="os-settings-row os-settings-row--split os-settings-row--wrap">
          <div className="os-settings-row-copy">
            <p className="os-settings-row-title">Reset via email</p>
            <p className="os-settings-row-desc">
              Send a verification reset link to{" "}
              <strong>{email || "your registered address"}</strong>
            </p>
          </div>
          <div className="os-settings-row-control">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => void handleSendResetEmail()}
              disabled={sendingReset || !email}
            >
              {sendingReset
                ? "Sending..."
                : resetSent
                  ? "Send another link"
                  : "Send reset link"}
            </Button>
          </div>
        </div>

        {(resetError || resetSent) && (
          <div className="os-settings-row">
            {resetError && (
              <p className="os-alert os-alert--error" role="alert">
                {resetError}
              </p>
            )}
            {resetSent && (
              <p className="os-alert os-alert--info" role="status">
                A password reset link was sent to {email}. Open it to choose a
                new password.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
