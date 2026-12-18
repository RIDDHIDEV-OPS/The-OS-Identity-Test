import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
  consentPolicies,
  createDefaultConsentPreferences,
} from "../consent/policies";
import { getCurrentConsent, recordConsent } from "../services/consent.service";
import { getOAuthConsentReturnTo } from "../utils/oauthContinuation";
import "./ConsentPage.css";

import type {
  ConsentPreferences,
  ConsentPolicy,
} from "../consent/policies";

type ChoiceAction = "all" | "selected" | "required";

export default function ConsentPage() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = new URLSearchParams(location.search).get(
    "returnTo"
  );
  const continuation = getOAuthConsentReturnTo(returnTo);
  const destination = continuation ?? "/account";
  const manageMode =
    new URLSearchParams(location.search).get("mode") === "manage";

  const [activePolicyId, setActivePolicyId] =
    useState(consentPolicies[0].id);
  const [preferences, setPreferences] =
    useState<ConsentPreferences>(
      createDefaultConsentPreferences
    );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    let active = true;

    if (!user?.id) {
      return () => {
        active = false;
      };
    }

    void getCurrentConsent(user.id)
      .then((consent) => {
        if (!active) return;

        if (consent) {
          setPreferences(consent.preferences);

          if (!manageMode) {
            navigate(destination, { replace: true });
          }
        } else {
          setPreferences(createDefaultConsentPreferences());
        }
      })
      .catch(() => {
        if (active) {
          setLoadError(
            "We couldn't load your consent choices. Please try again."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [
    destination,
    manageMode,
    navigate,
    retryCount,
    user?.id,
  ]);

  const activePolicy =
    consentPolicies.find(
      (policy) => policy.id === activePolicyId
    ) ?? consentPolicies[0];

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % consentPolicies.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex =
        (index - 1 + consentPolicies.length) %
        consentPolicies.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = consentPolicies.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextPolicy = consentPolicies[nextIndex];
      setActivePolicyId(nextPolicy.id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  function handleOptionalChoice(
    policy: ConsentPolicy,
    checked: boolean
  ) {
    if (policy.required) return;

    setPreferences((current) => ({
      ...current,
      [policy.id]: checked,
    }));
  }

  async function handleChoice(action: ChoiceAction) {
    if (saving || !user?.id) return;

    const selectedPreferences = Object.fromEntries(
      consentPolicies.map((policy) => [
        policy.id,
        policy.required ||
          (action === "all" ||
            (action === "selected" &&
              preferences[policy.id] === true)),
      ])
    );

    setSaveError("");
    setSaving(true);

    try {
      await recordConsent(user.id, selectedPreferences);
      navigate(destination, { replace: true });
    } catch {
      setSaveError(
        "We couldn't save your consent choices. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDecline() {
    if (saving) return;

    setSaveError("");
    setSaving(true);

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      setSaveError(
        "Unable to sign out. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="consent-page">
        <h1>The OS — Identity</h1>
        <h2>Loading consent choices</h2>
        <p role="status">Please wait...</p>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="consent-page">
        <h1>The OS — Identity</h1>
        <h2>Consent choices unavailable</h2>
        <p role="alert">{loadError}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setLoadError("");
            setRetryCount((count) => count + 1);
          }}
        >
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="consent-page">
      <h1>The OS — Identity</h1>
      <h2>
        {manageMode
          ? "Manage consent choices"
          : "Review consent choices"}
      </h2>

      <p className="consent-intro">
        Required items are needed to use your account.
        Optional choices can be changed later from your account.
      </p>

      <div
        className="consent-tablist"
        role="tablist"
        aria-label="Consent topics"
      >
        {consentPolicies.map((policy, index) => {
          const selected = policy.id === activePolicy.id;

          return (
            <div
              className="consent-tab-item"
              key={policy.id}
            >
              <input
                id={`consent-choice-${policy.id}`}
                type="checkbox"
                checked={
                  policy.required ||
                  preferences[policy.id] === true
                }
                disabled={policy.required || saving}
                aria-label={`${policy.title}, ${
                  policy.required ? "required" : "optional"
                }`}
                onChange={(event) =>
                  handleOptionalChoice(
                    policy,
                    event.target.checked
                  )
                }
              />
              <button
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                id={`consent-tab-${policy.id}`}
                className="consent-tab-button"
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`consent-panel-${policy.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() =>
                  setActivePolicyId(policy.id)
                }
                onKeyDown={(event) =>
                  handleTabKeyDown(event, index)
                }
              >
                <span>{policy.title}</span>
                <span className="consent-policy-badge">
                  {policy.required ? "Required" : "Optional"}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      <section
        id={`consent-panel-${activePolicy.id}`}
        className="consent-policy-content"
        role="tabpanel"
        aria-labelledby={`consent-tab-${activePolicy.id}`}
        tabIndex={0}
      >
        {activePolicy.sections.map((section) => (
          <section key={section.heading}>
            <h3>{section.heading}</h3>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
      </section>

      <p className="consent-selection-note">
        Required items are included in every choice. Optional
        items are off unless you select them.
      </p>

      {saveError && (
        <p role="alert" className="consent-error">
          {saveError}
        </p>
      )}

      <div className="consent-actions">
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleChoice("all")}
        >
          {saving ? "Saving..." : "Accept all"}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleChoice("selected")}
        >
          Accept selected
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleChoice("required")}
        >
          Accept only required
        </button>
      </div>

      <p className="consent-decline">
        If you don't accept the required items, you can{" "}
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleDecline()}
        >
          decline and sign out
        </button>
        .
      </p>
    </main>
  );
}
