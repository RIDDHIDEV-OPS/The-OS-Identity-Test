import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  Button,
  MailIcon,
  SplitLayout,
} from "@os/design-system";
import { resendSignupVerification } from "../services/auth.service";
import {
  getOAuthConsentReturnToFromSearch,
  withOAuthConsentReturnTo,
} from "../utils/oauthContinuation";

const RESEND_COOLDOWN_SECONDS = 60;

interface VerificationPendingState {
  email: string;
  cooldownSeconds: number;
}

function isVerificationPendingState(
  value: unknown
): value is VerificationPendingState {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const state = value as Record<string, unknown>;

  return (
    typeof state.email === "string" &&
    state.email.trim().length > 0 &&
    typeof state.cooldownSeconds === "number" &&
    Number.isInteger(state.cooldownSeconds) &&
    state.cooldownSeconds >= 0 &&
    state.cooldownSeconds <= RESEND_COOLDOWN_SECONDS
  );
}

function formatCountdown(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    seconds
  ).padStart(2, "0")}`;
}

export default function VerificationPendingPage() {
  const location = useLocation();
  const returnTo = getOAuthConsentReturnToFromSearch(
    location.search
  );
  const pendingState = isVerificationPendingState(location.state)
    ? location.state
    : null;
  const email = pendingState?.email.trim() ?? "";

  const [remainingSeconds, setRemainingSeconds] = useState(
    pendingState?.cooldownSeconds ?? 0
  );
  const [resending, setResending] = useState(false);
  const [resendError, setResendError] = useState("");
  const [resendSuccess, setResendSuccess] = useState(false);

  useEffect(() => {
    if (!email || remainingSeconds <= 0) return;

    const timer = window.setTimeout(() => {
      setRemainingSeconds((current) =>
        Math.max(0, current - 1)
      );
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [email, remainingSeconds]);

  async function handleResend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (resending || remainingSeconds > 0) return;

    setResendError("");
    setResendSuccess(false);
    setResending(true);

    try {
      const { error } = await resendSignupVerification(
        email,
        returnTo
      );

      if (error) {
        if (error.status === 429) {
          setRemainingSeconds(RESEND_COOLDOWN_SECONDS);
          setResendError(
            "Too many verification emails were requested. Please wait at least a minute before trying again."
          );
          return;
        }

        setResendError(
          "We couldn't resend the verification email. Please try again later."
        );
        return;
      }

      setRemainingSeconds(RESEND_COOLDOWN_SECONDS);
      setResendSuccess(true);
    } catch {
      setResendError(
        "Something went wrong while resending. Please try again later."
      );
    } finally {
      setResending(false);
    }
  }

  if (!email) {
    return (
      <Navigate
        to={withOAuthConsentReturnTo("/login", returnTo)}
        replace
      />
    );
  }

  return (
    <SplitLayout
      brandSlot={
        <Link
          className="os-brand"
          to="/"
          aria-label="The OS Identity home"
        >
          <span className="os-brand-mark" aria-hidden="true">
            O
          </span>
          <span className="os-brand-name">
            <span>The OS</span>
            <span>IDENTITY</span>
          </span>
        </Link>
      }
      headerLabel="CENTRAL IDENTITY"
      eyebrow="EMAIL VERIFICATION"
      headline="Confirm your"
      headlineAccent="email address."
      description="Open the verification link from your inbox in any browser or device to activate access across your connected apps."
      statusNote="Cross-browser verification enabled"
      footerLeft={<Link to="/">Back to The OS Identity</Link>}
      footerRight="One sign-in across your connected apps"
    >
      <span className="os-icon-badge" aria-hidden="true">
        <MailIcon />
      </span>

      <div className="os-card-header">
        <p className="os-eyebrow">NEXT STEP</p>
        <h2 className="os-card-title">Check your email</h2>
        <p className="os-card-description">
          If this email address needs verification, instructions can be sent to:
        </p>
      </div>

      <div
        className="os-alert os-alert--muted"
        style={{ marginTop: "18px", display: "grid", gap: "8px" }}
      >
        <strong style={{ color: "var(--foreground)", wordBreak: "break-word" }}>
          {email}
        </strong>
        <p>
          Check your inbox for a verification link. If you need a new one,
          request it below. You can open the link in any browser or on any
          device.
        </p>
      </div>

      <div style={{ marginTop: "18px" }}>
        {remainingSeconds > 0 ? (
          <div
            className="os-alert os-alert--info"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
            }}
          >
            <span>You can request a verification email in:</span>
            <span className="os-countdown-value" aria-live="off">
              {formatCountdown(remainingSeconds)}
            </span>
          </div>
        ) : (
          <p className="os-field-hint">
            You can request a verification email now.
          </p>
        )}
      </div>

      <form
        className="os-form"
        onSubmit={handleResend}
        style={{ marginTop: "16px" }}
      >
        <Button
          type="submit"
          variant="primary"
          fullWidth
          disabled={resending || remainingSeconds > 0}
          icon={
            !resending && remainingSeconds === 0 ? (
              <ArrowRightIcon />
            ) : undefined
          }
        >
          {resending
            ? "Sending..."
            : remainingSeconds > 0
              ? `Request available in ${formatCountdown(remainingSeconds)}`
              : "Request verification email"}
        </Button>

        {resendSuccess && (
          <p className="os-alert os-alert--info" role="status">
            If this email address needs verification, a new email has been
            requested.
          </p>
        )}

        {resendError && (
          <p className="os-alert os-alert--error" role="alert">
            {resendError}
          </p>
        )}
      </form>

      <p className="os-card-meta">
        <Link
          className="os-link os-back-link"
          to={withOAuthConsentReturnTo("/login", returnTo)}
        >
          <ArrowLeftIcon />
          Back to login
        </Link>
      </p>
    </SplitLayout>
  );
}
