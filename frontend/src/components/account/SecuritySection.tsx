import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Factor, User } from "@supabase/supabase-js";
import { Badge, Button, Input } from "@os/design-system";
import { supabase } from "../../config/supabase";
import type { AssuranceLevel } from "../../types/auth.types";
import type { AccountSectionId } from "./accountTypes";

interface SecuritySectionProps {
  user: User;
  currentLevel: AssuranceLevel;
  nextLevel: AssuranceLevel;
  onRefreshAuth: () => Promise<void>;
  onNavigate: (section: AccountSectionId) => void;
}

interface EnrollmentDraft {
  factorId: string;
  qrCode: string;
  secret: string;
}

export function SecuritySection({
  user,
  currentLevel,
  nextLevel,
  onRefreshAuth,
  onNavigate,
}: SecuritySectionProps) {
  const [factorsState, setFactorsState] = useState<{
    factors: Factor[];
    loaded: boolean;
  }>({ factors: [], loaded: false });
  const [mfaError, setMfaError] = useState("");
  const [mfaSuccess, setMfaSuccess] = useState("");

  const [enrolling, setEnrolling] = useState(false);
  const [draft, setDraft] = useState<EnrollmentDraft | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const loadFactors = useCallback(async () => {
    try {
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) {
        setMfaError("Unable to load two-factor authentication status.");
        setFactorsState((prev) => ({ ...prev, loaded: true }));
        return;
      }
      setFactorsState({ factors: data.all ?? [], loaded: true });
    } catch {
      setMfaError("Unable to load two-factor authentication status.");
      setFactorsState((prev) => ({ ...prev, loaded: true }));
    }
  }, []);

  useEffect(() => {
    let active = true;
    void supabase.auth.mfa
      .listFactors()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setMfaError("Unable to load two-factor authentication status.");
          setFactorsState((prev) => ({ ...prev, loaded: true }));
          return;
        }
        setFactorsState({ factors: data.all ?? [], loaded: true });
      })
      .catch(() => {
        if (active) {
          setMfaError("Unable to load two-factor authentication status.");
          setFactorsState((prev) => ({ ...prev, loaded: true }));
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const factors = factorsState.factors;
  const loadingFactors = !factorsState.loaded;

  async function handleStartEnroll() {
    if (enrolling) return;
    setMfaError("");
    setMfaSuccess("");
    setEnrolling(true);

    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "The OS Authenticator",
      });

      if (error || !data) {
        setMfaError(
          error?.message || "Unable to start authenticator setup right now."
        );
        return;
      }

      setDraft({
        factorId: data.id,
        qrCode: data.totp.qr_code,
        secret: data.totp.secret,
      });
      setVerifyCode("");
    } catch {
      setMfaError("Unable to start authenticator setup right now.");
    } finally {
      setEnrolling(false);
    }
  }

  async function handleVerifyEnroll(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || verifying) return;

    const code = verifyCode.trim();
    if (!/^\d{6}$/.test(code)) {
      setMfaError("Enter the 6-digit code from your authenticator app.");
      return;
    }

    setMfaError("");
    setMfaSuccess("");
    setVerifying(true);

    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: draft.factorId,
        code,
      });

      if (error) {
        setMfaError(
          error.message || "Invalid verification code. Please try again."
        );
        return;
      }

      setDraft(null);
      setVerifyCode("");
      setMfaSuccess("Two-factor authentication is now enabled.");
      await loadFactors();
      await onRefreshAuth();
    } catch {
      setMfaError("Unable to verify authenticator code.");
    } finally {
      setVerifying(false);
    }
  }

  async function handleUnenroll(factorId: string) {
    if (removingId) return;
    setMfaError("");
    setMfaSuccess("");
    setRemovingId(factorId);

    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId });
      if (error) {
        setMfaError(error.message || "Unable to remove authenticator factor.");
        return;
      }

      setMfaSuccess("Authenticator factor removed.");
      await loadFactors();
      await onRefreshAuth();
    } catch {
      setMfaError("Unable to remove authenticator factor.");
    } finally {
      setRemovingId(null);
    }
  }

  const verifiedFactors = factors.filter((f) => f.status === "verified");
  const mfaEnrolled = nextLevel === "aal2" || verifiedFactors.length > 0;
  const mfaVerified = currentLevel === "aal2";
  const providers = Array.isArray(user.app_metadata?.providers)
    ? user.app_metadata.providers.filter(
        (item): item is string => typeof item === "string"
      )
    : ["email"];

  return (
    <div className="os-account-section-stack">
      <div className="os-account-section-head">
        <h1 className="os-account-section-title">Security &amp; sign-in</h1>
      </div>

      <section className="os-settings-card" aria-label="Security and sign-in">
        <div className="os-settings-row os-settings-row--split">
          <div className="os-settings-row-copy">
            <p className="os-settings-row-title">Authentication status</p>
            <p className="os-settings-row-desc">
              Session verification state for your central identity
            </p>
          </div>
          <div className="os-settings-row-control">
            <Badge tone="success">Authenticated</Badge>
          </div>
        </div>

        <div className="os-settings-row os-settings-row--split">
          <div className="os-settings-row-copy">
            <p className="os-settings-row-title">Assurance level</p>
            <p className="os-settings-row-desc">
              Current: {currentLevel || "Unavailable"} &middot; Next:{" "}
              {nextLevel || "Unavailable"}
            </p>
          </div>
          <div className="os-settings-row-control">
            <Badge tone={mfaVerified ? "success" : "neutral"}>
              {mfaVerified ? "Verified (AAL2)" : "Standard (AAL1)"}
            </Badge>
          </div>
        </div>

        <div className="os-settings-row os-settings-row--split">
          <div className="os-settings-row-copy">
            <p className="os-settings-row-title">Linked providers</p>
            <p className="os-settings-row-desc">
              Sign-in methods connected to this identity
            </p>
          </div>
          <div className="os-settings-row-control">
            {providers.map((provider) => (
              <Badge key={provider} tone="primary">
                {provider}
              </Badge>
            ))}
          </div>
        </div>

        <div className="os-settings-row">
          <div className="os-settings-row--split os-settings-row--wrap">
            <div className="os-settings-row-copy">
              <p className="os-settings-row-title">
                2-Step Verification (TOTP)
              </p>
              <p className="os-settings-row-desc">
                Protect your identity with an authenticator app such as Google
                Authenticator, 1Password, or Authy
              </p>
            </div>
            <div className="os-settings-row-control">
              <Badge tone={mfaEnrolled ? "success" : "warning"}>
                {mfaEnrolled ? "Enrolled" : "Not enrolled"}
              </Badge>
              {!loadingFactors && !draft && verifiedFactors.length === 0 && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => void handleStartEnroll()}
                  disabled={enrolling}
                >
                  {enrolling ? "Preparing..." : "Set up authenticator"}
                </Button>
              )}
            </div>
          </div>

          {mfaError && (
            <p
              className="os-alert os-alert--error"
              role="alert"
              style={{ marginTop: "12px" }}
            >
              {mfaError}
            </p>
          )}

          {mfaSuccess && (
            <p
              className="os-alert os-alert--info"
              role="status"
              style={{ marginTop: "12px" }}
            >
              {mfaSuccess}
            </p>
          )}

          {loadingFactors ? (
            <p className="os-settings-row-desc" style={{ marginTop: "10px" }}>
              Checking enrolled authenticators...
            </p>
          ) : draft ? (
            <form
              className="os-settings-inline-edit"
              onSubmit={handleVerifyEnroll}
            >
              <div className="os-account-qr-box">
                <img
                  src={draft.qrCode}
                  alt="Authenticator QR code"
                  className="os-account-qr-img"
                />
                <div className="os-account-qr-meta">
                  <p className="os-settings-row-label">
                    Scan QR or enter secret key
                  </p>
                  <code className="os-account-code">{draft.secret}</code>
                </div>
              </div>

              <Input
                id="mfa-verify-code"
                label="6-digit verification code"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={verifyCode}
                onChange={(event) => setVerifyCode(event.target.value)}
                disabled={verifying}
                required
              />

              <div className="os-account-panel-actions">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={verifying}
                >
                  {verifying ? "Verifying..." : "Verify & enable 2FA"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  onClick={() => setDraft(null)}
                  disabled={verifying}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : verifiedFactors.length > 0 ? (
            <div
              className="os-account-factor-list"
              style={{ marginTop: "14px" }}
            >
              {verifiedFactors.map((factor) => (
                <div key={factor.id} className="os-account-factor-item">
                  <div>
                    <strong>
                      {factor.friendly_name || "Authenticator app"}
                    </strong>
                    <span className="os-settings-row-desc">
                      TOTP &middot; Active
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleUnenroll(factor.id)}
                    disabled={removingId === factor.id}
                  >
                    {removingId === factor.id ? "Removing..." : "Remove"}
                  </Button>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="os-settings-footer">
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => onNavigate("password")}
          >
            Manage password
          </Button>
        </div>
      </section>
    </div>
  );
}
