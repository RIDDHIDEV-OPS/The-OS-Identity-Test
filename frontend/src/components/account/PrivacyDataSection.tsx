import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { User } from "@supabase/supabase-js";
import { Badge, Button, Checkbox } from "@os/design-system";
import {
  consentPolicies,
  createDefaultConsentPreferences,
} from "../../consent/policies";
import type { ConsentPreferences } from "../../consent/policies";
import {
  getCurrentConsent,
  recordConsent,
} from "../../services/consent.service";
import { formatAccountDate } from "./accountTypes";
import type { TimeDisplayMode } from "./accountTypes";

interface PrivacyDataSectionProps {
  user: User;
  timeMode: TimeDisplayMode;
}

export function PrivacyDataSection({
  user,
  timeMode,
}: PrivacyDataSectionProps) {
  const [preferences, setPreferences] = useState<ConsentPreferences>(
    createDefaultConsentPreferences
  );
  const [acceptedAt, setAcceptedAt] = useState<string | null>(null);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedNotice, setSavedNotice] = useState("");

  const loading = loadedUserId !== user.id;

  useEffect(() => {
    let active = true;

    void getCurrentConsent(user.id)
      .then((consent) => {
        if (!active) return;
        if (consent) {
          setPreferences(consent.preferences);
          setAcceptedAt(consent.acceptedAt);
        }
        setError("");
      })
      .catch(() => {
        if (active) {
          setError("Unable to load saved consent preferences.");
        }
      })
      .finally(() => {
        if (active) setLoadedUserId(user.id);
      });

    return () => {
      active = false;
    };
  }, [user.id]);

  async function handleSavePreferences() {
    if (saving) return;
    setError("");
    setSavedNotice("");
    setSaving(true);

    try {
      await recordConsent(user.id, preferences);
      setAcceptedAt(new Date().toISOString());
      setSavedNotice("Privacy and consent preferences updated.");
    } catch {
      setError("Unable to save consent preferences right now.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="os-account-section-stack">
      <div className="os-account-section-head">
        <div>
          <p className="os-eyebrow">DATA &amp; PRIVACY</p>
          <h1 className="os-account-section-title">Privacy &amp; consent controls</h1>
          <p className="os-account-section-subtitle">
            Review required legal agreements and toggle optional ecosystem
            consent preferences.
          </p>
        </div>
      </div>

      <article className="os-card os-account-panel">
          <div className="os-card-header">
            <div className="os-account-row-between">
              <h2 className="os-account-panel-title">Consent preferences</h2>
              <Link className="os-link" to="/consent?mode=manage">
                Full policy reader
              </Link>
            </div>
            <p className="os-card-description">
              {acceptedAt
                ? `Last confirmed on ${formatAccountDate(acceptedAt, timeMode)}`
                : "Manage your active ecosystem consent settings."}
            </p>
          </div>

          {loading ? (
            <p className="os-field-hint" style={{ marginTop: "14px" }}>
              Loading consent record...
            </p>
          ) : (
            <div className="os-account-consent-list" style={{ marginTop: "14px" }}>
              {consentPolicies.map((policy) => (
                <div key={policy.id} className="os-account-consent-row">
                  <Checkbox
                    label={policy.title}
                    checked={policy.required || preferences[policy.id] === true}
                    disabled={policy.required || saving}
                    onChange={(event) => {
                      if (policy.required) return;
                      setPreferences((prev) => ({
                        ...prev,
                        [policy.id]: event.target.checked,
                      }));
                    }}
                  />
                  <Badge tone={policy.required ? "primary" : "neutral"}>
                    {policy.required ? "Required" : "Optional"}
                  </Badge>
                </div>
              ))}
            </div>
          )}

          {error && (
            <p
              className="os-alert os-alert--error"
              role="alert"
              style={{ marginTop: "14px" }}
            >
              {error}
            </p>
          )}

          {savedNotice && (
            <p
              className="os-alert os-alert--info"
              role="status"
              style={{ marginTop: "14px" }}
            >
              {savedNotice}
            </p>
          )}

          <div className="os-account-panel-actions" style={{ marginTop: "16px" }}>
            <Button
              variant="primary"
              size="md"
              onClick={() => void handleSavePreferences()}
              disabled={loading || saving}
            >
              {saving ? "Saving..." : "Save preferences"}
            </Button>
          </div>
        </article>
    </div>
  );
}
