import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { Badge, Button, CheckIcon, Input } from "@os/design-system";
import {
  updateUserAvatar,
  updateUserEmail,
  updateUserProfile,
} from "../../services/auth.service";
import { getSafeAvatarUrl } from "../../services/rememberedAccounts.service";
import {
  formatAccountDate,
  processAvatarImage,
} from "./accountTypes";
import type { TimeDisplayMode } from "./accountTypes";
import { CopyIcon } from "./AccountIcons";

interface PersonalInfoSectionProps {
  user: User;
  timeMode: TimeDisplayMode;
  onChangeTimeMode: (mode: TimeDisplayMode) => void;
  onProfileUpdated: () => Promise<void>;
}

export function PersonalInfoSection({
  user,
  timeMode,
  onChangeTimeMode,
  onProfileUpdated,
}: PersonalInfoSectionProps) {
  const initialFirst =
    typeof user.user_metadata.first_name === "string"
      ? user.user_metadata.first_name
      : "";
  const initialLast =
    typeof user.user_metadata.last_name === "string"
      ? user.user_metadata.last_name
      : "";

  const [firstName, setFirstName] = useState(initialFirst);
  const [lastName, setLastName] = useState(initialLast);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const savedAvatarUrl =
    getSafeAvatarUrl(user.user_metadata.avatar_url) ??
    getSafeAvatarUrl(user.user_metadata.picture);
  const [previewAvatarUrl, setPreviewAvatarUrl] = useState<string | null | undefined>(
    undefined
  );
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [avatarSuccess, setAvatarSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const displayedAvatarUrl =
    previewAvatarUrl === undefined ? savedAvatarUrl : previewAvatarUrl ?? undefined;
  const displayInitial =
    (firstName.trim() || user.email || "O").charAt(0).toUpperCase();

  const [editingEmail, setEditingEmail] = useState(false);
  const [newEmail, setNewEmail] = useState(user.email ?? "");
  const [savingEmail, setSavingEmail] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");

  const [copiedId, setCopiedId] = useState(false);

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingProfile) return;

    const trimmedFirst = firstName.trim();
    if (!trimmedFirst) {
      setProfileError("First name is required.");
      return;
    }

    setProfileError("");
    setProfileSuccess("");
    setSavingProfile(true);

    try {
      const { error } = await updateUserProfile(trimmedFirst, lastName);
      if (error) {
        setProfileError(error.message || "Unable to update profile.");
        return;
      }

      await onProfileUpdated();
      setProfileSuccess("Profile name updated across your central identity.");
    } catch {
      setProfileError("Unable to update profile right now.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleUpdateEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingEmail) return;

    const trimmed = newEmail.trim();
    if (!trimmed || trimmed === (user.email ?? "")) {
      setEmailError("Enter a different email address to update.");
      return;
    }

    setEmailError("");
    setEmailSuccess("");
    setSavingEmail(true);

    try {
      const { error } = await updateUserEmail(trimmed);
      if (error) {
        setEmailError(
          error.message || "Unable to request an email change right now."
        );
        return;
      }

      setEmailSuccess(
        `Confirmation instructions sent to ${trimmed}. Open the link to finalize the change.`
      );
      setEditingEmail(false);
    } catch {
      setEmailError("Unable to request an email change right now.");
    } finally {
      setSavingEmail(false);
    }
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || savingAvatar) return;

    setAvatarError("");
    setAvatarSuccess("");
    setSavingAvatar(true);

    try {
      const dataUrl = await processAvatarImage(file);
      setPreviewAvatarUrl(dataUrl);

      const { error } = await updateUserAvatar(dataUrl);
      if (error) {
        setPreviewAvatarUrl(undefined);
        setAvatarError(error.message || "Unable to save profile photo.");
        return;
      }

      await onProfileUpdated();
      setPreviewAvatarUrl(undefined);
      setAvatarSuccess("Profile photo updated.");
    } catch (uploadError) {
      setPreviewAvatarUrl(undefined);
      setAvatarError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload profile photo."
      );
    } finally {
      setSavingAvatar(false);
    }
  }

  async function handleRemoveAvatar() {
    if (savingAvatar || !displayedAvatarUrl) return;

    setAvatarError("");
    setAvatarSuccess("");
    setSavingAvatar(true);
    setPreviewAvatarUrl(null);

    try {
      const { error } = await updateUserAvatar(null);
      if (error) {
        setPreviewAvatarUrl(undefined);
        setAvatarError(error.message || "Unable to remove profile photo.");
        return;
      }

      await onProfileUpdated();
      setPreviewAvatarUrl(undefined);
      setAvatarSuccess("Profile photo removed.");
    } catch {
      setPreviewAvatarUrl(undefined);
      setAvatarError("Unable to remove profile photo.");
    } finally {
      setSavingAvatar(false);
    }
  }

  async function handleCopyId() {
    try {
      await navigator.clipboard.writeText(user.id);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  }

  return (
    <div className="os-account-section-stack">
      <div className="os-account-section-head">
        <div>
          <p className="os-eyebrow">PERSONAL INFO</p>
          <h1 className="os-account-section-title">Basic identity details</h1>
          <p className="os-account-section-subtitle">
            Manage the name, contact email, and regional formatting shown across
            your connected ecosystem.
          </p>
        </div>
      </div>

      <div className="os-account-cards-grid">
        <article className="os-card os-account-panel">
          <div className="os-card-header">
            <h2 className="os-account-panel-title">Profile &amp; photo</h2>
            <p className="os-card-description">
              Shared with authorized apps when you approve identity access.
            </p>
          </div>

          <div className="os-account-photo-row">
            <div className="os-account-photo-preview" aria-hidden="true">
              {displayedAvatarUrl ? (
                <img src={displayedAvatarUrl} alt="" />
              ) : (
                <span>{displayInitial}</span>
              )}
            </div>

            <div className="os-account-photo-controls">
              <div className="os-account-panel-actions">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="os-sr-only"
                  aria-label="Upload profile photo"
                  onChange={(event) => void handleAvatarChange(event)}
                  disabled={savingAvatar}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={savingAvatar}
                >
                  {savingAvatar
                    ? "Uploading..."
                    : displayedAvatarUrl
                      ? "Change photo"
                      : "Upload photo"}
                </Button>
                {displayedAvatarUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => void handleRemoveAvatar()}
                    disabled={savingAvatar}
                  >
                    Remove
                  </Button>
                )}
              </div>
              <p className="os-field-hint">
                PNG, JPG, WebP, or GIF. Cropped to a square automatically.
              </p>
            </div>
          </div>

          {avatarError && (
            <p
              className="os-alert os-alert--error"
              role="alert"
              style={{ marginTop: "10px" }}
            >
              {avatarError}
            </p>
          )}

          {avatarSuccess && (
            <p
              className="os-alert os-alert--info"
              role="status"
              style={{ marginTop: "10px" }}
            >
              {avatarSuccess}
            </p>
          )}

          <form className="os-form" onSubmit={handleSaveProfile}>
            <div className="os-field-row">
              <Input
                id="account-first-name"
                label="First name *"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                disabled={savingProfile}
                required
                placeholder="Ada"
              />
              <Input
                id="account-last-name"
                label="Last name"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                disabled={savingProfile}
                placeholder="Lovelace"
              />
            </div>

            {profileError && (
              <p className="os-alert os-alert--error" role="alert">
                {profileError}
              </p>
            )}

            {profileSuccess && (
              <p className="os-alert os-alert--info" role="status">
                {profileSuccess}
              </p>
            )}

            <div className="os-account-panel-actions">
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={savingProfile}
              >
                {savingProfile ? "Saving..." : "Save profile"}
              </Button>
            </div>
          </form>
        </article>

        <article className="os-card os-account-panel">
          <div className="os-card-header">
            <h2 className="os-account-panel-title">Contact &amp; identifiers</h2>
            <p className="os-card-description">
              Primary email, verification status, and central UUID.
            </p>
          </div>

          <dl className="os-account-dl">
            <div>
              <dt>Primary email</dt>
              <dd className="os-account-dd-inline">
                <span>{user.email || "Unavailable"}</span>
                <Badge tone={user.email_confirmed_at ? "success" : "warning"}>
                  {user.email_confirmed_at ? "Verified" : "Unverified"}
                </Badge>
              </dd>
            </div>
            <div>
              <dt>Identity ID</dt>
              <dd className="os-account-dd-inline">
                <code className="os-account-code">{user.id}</code>
                <button
                  type="button"
                  className="os-btn os-btn--secondary os-btn--sm"
                  onClick={() => void handleCopyId()}
                >
                  {copiedId ? (
                    <>
                      <CheckIcon width={14} height={14} />
                      Copied
                    </>
                  ) : (
                    <>
                      <CopyIcon width={14} height={14} />
                      Copy
                    </>
                  )}
                </button>
              </dd>
            </div>
            <div>
              <dt>Account created</dt>
              <dd>{formatAccountDate(user.created_at, timeMode)}</dd>
            </div>
            <div>
              <dt>Last sign-in</dt>
              <dd>{formatAccountDate(user.last_sign_in_at, timeMode)}</dd>
            </div>
          </dl>

          {emailSuccess && (
            <p
              className="os-alert os-alert--info"
              role="status"
              style={{ marginTop: "14px" }}
            >
              {emailSuccess}
            </p>
          )}

          {!editingEmail ? (
            <div className="os-account-panel-actions" style={{ marginTop: "16px" }}>
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setEditingEmail(true);
                  setEmailError("");
                  setEmailSuccess("");
                }}
              >
                Change email address
              </Button>
            </div>
          ) : (
            <form
              className="os-form"
              onSubmit={handleUpdateEmail}
              style={{ marginTop: "16px" }}
            >
              <Input
                id="account-new-email"
                label="New email address"
                type="email"
                value={newEmail}
                onChange={(event) => setNewEmail(event.target.value)}
                required
                disabled={savingEmail}
                hint="A confirmation link will be sent before the change takes effect."
              />

              {emailError && (
                <p className="os-alert os-alert--error" role="alert">
                  {emailError}
                </p>
              )}

              <div className="os-account-panel-actions">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={savingEmail}
                >
                  {savingEmail ? "Sending..." : "Send confirmation"}
                </Button>
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => setEditingEmail(false)}
                  disabled={savingEmail}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </article>
      </div>

      <article className="os-card os-account-panel">
        <div className="os-account-row-between">
          <div>
            <h2 className="os-account-panel-title">Time &amp; regional display</h2>
            <p className="os-card-description">
              Choose how account and session timestamps are displayed on this
              device.
            </p>
          </div>
          <div className="os-account-segmented" role="group" aria-label="Timezone display">
            <button
              type="button"
              className={`os-account-seg-btn${
                timeMode === "local" ? " is-active" : ""
              }`}
              onClick={() => onChangeTimeMode("local")}
            >
              Local time
            </button>
            <button
              type="button"
              className={`os-account-seg-btn${
                timeMode === "utc" ? " is-active" : ""
              }`}
              onClick={() => onChangeTimeMode("utc")}
            >
              UTC
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
