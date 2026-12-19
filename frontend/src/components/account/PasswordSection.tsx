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
        <div>
          <p className="os-eyebrow">PASSWORD</p>
          <h1 className="os-account-section-title">Password management</h1>
          <p className="os-account-section-subtitle">
            Choose a strong password for your central identity or send yourself
            a verification reset link.
          </p>
        </div>
      </div>

      <div className="os-account-cards-grid">
        <article className="os-card os-account-panel">
          <div className="os-card-header">
            <h2 className="os-account-panel-title">Change password</h2>
            <p className="os-card-description">
              Use at least 12 characters that you don&apos;t reuse elsewhere.
            </p>
          </div>

          <form className="os-form" onSubmit={handleChangePassword}>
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
              hint="Minimum 12 characters."
              disabled={updating}
              required
            />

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

            <div className="os-account-panel-actions">
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={updating}
              >
                {updating ? "Updating..." : "Update password"}
              </Button>
            </div>
          </form>
        </article>

        <article className="os-card os-account-panel">
          <div className="os-card-header">
            <h2 className="os-account-panel-title">Reset via email</h2>
            <p className="os-card-description">
              Prefer an email confirmation flow? Send a secure reset link to{" "}
              <strong>{email || "your registered address"}</strong>.
            </p>
          </div>

          {resetError && (
            <p
              className="os-alert os-alert--error"
              role="alert"
              style={{ marginTop: "14px" }}
            >
              {resetError}
            </p>
          )}

          {resetSent && (
            <p
              className="os-alert os-alert--info"
              role="status"
              style={{ marginTop: "14px" }}
            >
              A password reset link was sent to {email}. Open it to choose a new
              password.
            </p>
          )}

          <div className="os-account-panel-actions" style={{ marginTop: "18px" }}>
            <Button
              variant="secondary"
              size="md"
              onClick={() => void handleSendResetEmail()}
              disabled={sendingReset || !email}
            >
              {sendingReset
                ? "Sending reset link..."
                : resetSent
                  ? "Send another reset link"
                  : "Send reset link via email"}
            </Button>
          </div>
        </article>
      </div>
    </div>
  );
}
