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

  async function submitEmailUpdate() {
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
        <h1 className="os-account-section-title">Personal info</h1>
      </div>

      <form className="os-settings-card" onSubmit={handleSaveProfile}>
        <div className="os-settings-row">
          <div className="os-settings-row--split os-settings-row--wrap">
            <div className="os-account-photo-lead">
              <div className="os-account-photo-preview" aria-hidden="true">
                {displayedAvatarUrl ? (
                  <img src={displayedAvatarUrl} alt="" />
                ) : (
                  <span>{displayInitial}</span>
                )}
              </div>

              <div className="os-settings-row-copy">
                <p className="os-settings-row-title">Profile photo</p>
                <p className="os-settings-row-desc">
                  PNG, JPG, WebP, or GIF. Cropped to a square automatically.
                </p>
              </div>
            </div>

            <div className="os-settings-row-control">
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
          </div>

          {avatarError && (
            <p
              className="os-alert os-alert--error"
              role="alert"
              style={{ marginTop: "12px" }}
            >
              {avatarError}
            </p>
          )}

          {avatarSuccess && (
            <p
              className="os-alert os-alert--info"
              role="status"
              style={{ marginTop: "12px" }}
            >
              {avatarSuccess}
            </p>
          )}
        </div>

        <div className="os-settings-row os-settings-row--field">
          <div className="os-settings-grid-2">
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
        </div>

        <div className="os-settings-row">
          <div className="os-settings-row--split os-settings-row--wrap">
            <div className="os-settings-row-copy">
              <p className="os-settings-row-title">
                Primary email{" "}
                <Badge tone={user.email_confirmed_at ? "success" : "warning"}>
                  {user.email_confirmed_at ? "Verified" : "Unverified"}
                </Badge>
              </p>
              <p className="os-settings-row-desc">
                {user.email || "Unavailable"}
              </p>
            </div>

            {!editingEmail && (
              <div className="os-settings-row-control">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setEditingEmail(true);
                    setEmailError("");
                    setEmailSuccess("");
                  }}
                >
                  Change email
                </Button>
              </div>
            )}
          </div>

          {emailSuccess && (
            <p
              className="os-alert os-alert--info"
              role="status"
              style={{ marginTop: "12px" }}
            >
              {emailSuccess}
            </p>
          )}

          {editingEmail && (
            <div className="os-settings-inline-edit">
              <Input
                id="account-new-email"
                label="New email address"
                type="email"
                value={newEmail}
                onChange={(event) => setNewEmail(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    event.stopPropagation();
                    void submitEmailUpdate();
                  }
                }}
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
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => void submitEmailUpdate()}
                  disabled={savingEmail}
                >
                  {savingEmail ? "Sending..." : "Send confirmation"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingEmail(false)}
                  disabled={savingEmail}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="os-settings-row os-settings-row--split os-settings-row--wrap">
          <div className="os-settings-row-copy">
            <p className="os-settings-row-title">Identity ID</p>
            <p className="os-settings-row-desc">
              <code className="os-account-code">{user.id}</code>
            </p>
          </div>
          <div className="os-settings-row-control">
            <Button
              type="button"
              variant="secondary"
              size="sm"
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
            </Button>
          </div>
        </div>

        <div className="os-settings-row os-settings-row--split os-settings-row--wrap">
          <div className="os-settings-row-copy">
            <p className="os-settings-row-title">Account activity</p>
            <p className="os-settings-row-desc">
              Created {formatAccountDate(user.created_at, timeMode)} &middot;
              Last sign-in {formatAccountDate(user.last_sign_in_at, timeMode)}
            </p>
          </div>
        </div>

        <div className="os-settings-row os-settings-row--split">
          <div className="os-settings-row-copy">
            <p className="os-settings-row-title">Use UTC timestamps</p>
            <p className="os-settings-row-desc">
              Display account and session timestamps in UTC instead of local
              browser time
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={timeMode === "utc"}
            aria-label="Use UTC timestamps"
            className={`os-toggle${timeMode === "utc" ? " is-checked" : ""}`}
            onClick={() =>
              onChangeTimeMode(timeMode === "utc" ? "local" : "utc")
            }
          >
            <span className="os-toggle-thumb" />
          </button>
        </div>

        <div className="os-settings-footer os-settings-footer--between">
          <div className="os-settings-status">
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
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={savingProfile}
          >
            {savingProfile ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
