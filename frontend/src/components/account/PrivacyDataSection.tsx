import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { User } from "@supabase/supabase-js";
import { Badge, Button } from "@os/design-system";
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
        <h1 className="os-account-section-title">Data &amp; privacy</h1>
        <Link className="os-link" to="/consent?mode=manage">
          Full policy reader
        </Link>
      </div>

      <section className="os-settings-card" aria-label="Consent preferences">
        {loading ? (
          <div className="os-settings-row">
            <p className="os-settings-row-desc">Loading consent record...</p>
          </div>
        ) : (
          consentPolicies.map((policy) => {
            const isChecked =
              policy.required || preferences[policy.id] === true;

            return (
              <div
                key={policy.id}
                className="os-settings-row os-settings-row--split"
              >
                <div className="os-settings-row-copy">
                  <p className="os-settings-row-title">{policy.title}</p>
                  <p className="os-settings-row-desc">
                    {policy.required
                      ? "Required legal agreement"
                      : "Optional ecosystem preference"}
                  </p>
                </div>

                <div className="os-settings-row-control">
                  <Badge tone={policy.required ? "primary" : "neutral"}>
                    {policy.required ? "Required" : "Optional"}
                  </Badge>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isChecked}
                    aria-label={policy.title}
                    disabled={policy.required || saving}
                    className={`os-toggle${isChecked ? " is-checked" : ""}`}
                    onClick={() => {
                      if (policy.required) return;
                      setPreferences((prev) => ({
                        ...prev,
                        [policy.id]: !isChecked,
                      }));
                    }}
                  >
                    <span className="os-toggle-thumb" />
                  </button>
                </div>
              </div>
            );
          })
        )}

        <div className="os-settings-footer os-settings-footer--between">
          <div className="os-settings-status">
            {error ? (
              <p className="os-alert os-alert--error" role="alert">
                {error}
              </p>
            ) : savedNotice ? (
              <p className="os-alert os-alert--info" role="status">
                {savedNotice}
              </p>
            ) : acceptedAt ? (
              <span className="os-settings-status--muted">
                Last confirmed on {formatAccountDate(acceptedAt, timeMode)}
              </span>
            ) : null}
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => void handleSavePreferences()}
            disabled={loading || saving}
          >
            {saving ? "Saving..." : "Save preferences"}
          </Button>
        </div>
      </section>
    </div>
  );
}
