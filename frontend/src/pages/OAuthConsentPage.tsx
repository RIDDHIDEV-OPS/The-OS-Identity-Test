import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  Badge,
  Button,
  LoadingScreen,
  SplitLayout,
} from "@os/design-system";
import { useAuth } from "../hooks/useAuth";
import { getCurrentConsent } from "../services/consent.service";
import { supabase } from "../config/supabase";
import {
  getOAuthConsentReturnTo,
  markOAuthConsentAccountChosen,
  withOAuthConsentReturnTo,
} from "../utils/oauthContinuation";
import { rememberAccount } from "../services/rememberedAccounts.service";

interface AuthorizationDetails {
  authorization_id: string;
  client: {
    name: string;
    uri: string;
  };
  scope: string;
}

type AuthorizationRequestState =
  | {
      key: string;
      kind: "details";
      details: AuthorizationDetails;
    }
  | {
      key: string;
      kind: "error";
      message: string;
    };

const SCOPE_DESCRIPTIONS: Record<string, string> = {
  openid: "Authenticate you and provide a stable account identifier.",
  email: "Share your email address with this application.",
  profile: "Share basic profile information with this application.",
  phone: "Share your phone number with this application.",
};

function describeScope(scope: string): string {
  return (
    SCOPE_DESCRIPTIONS[scope] ??
    `Share the "${scope}" information requested by this application.`
  );
}

export default function OAuthConsentPage() {
  const { status, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const authorizationIds =
    searchParams.getAll("authorization_id");
  const authorizationId =
    authorizationIds.length === 1 &&
    authorizationIds[0].trim().length <= 2048
      ? authorizationIds[0].trim()
      : "";
  const accountChoiceValues =
    searchParams.getAll("account_chosen");
  const invalidAccountChoice =
    accountChoiceValues.length > 1 ||
    accountChoiceValues.some((value) => value !== "1");
  const accountChosen =
    accountChoiceValues.length === 1 &&
    accountChoiceValues[0] === "1";
  const baseContinuation = authorizationId
    ? getOAuthConsentReturnTo(
        `/oauth/consent?${new URLSearchParams({
          authorization_id: authorizationId,
        })}`
      )
    : null;
  const continuation =
    accountChosen && baseContinuation
      ? markOAuthConsentAccountChosen(baseContinuation)
      : baseContinuation;

  const [requestState, setRequestState] =
    useState<AuthorizationRequestState | null>(null);
  const [decision, setDecision] = useState<
    "approve" | "deny" | null
  >(null);
  const [decisionError, setDecisionError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [rememberAccountWarning, setRememberAccountWarning] =
    useState(() => {
      const state = location.state as
        | { rememberAccountWarning?: unknown }
        | null;
      return typeof state?.rememberAccountWarning === "string"
        ? state.rememberAccountWarning
        : "";
    });
  const requestKey = `${user?.id ?? ""}:${authorizationId}:${retryCount}`;

  useEffect(() => {
    let active = true;

    if (
      !authorizationId ||
      invalidAccountChoice ||
      status === "loading"
    ) {
      return () => {
        active = false;
      };
    }

    if (!accountChosen) {
      if (baseContinuation) {
        navigate(
          withOAuthConsentReturnTo(
            "/account-chooser",
            baseContinuation
          ),
          { replace: true }
        );
      }
      return () => {
        active = false;
      };
    }

    if (status === "unauthenticated") {
      if (continuation) {
        navigate(
          withOAuthConsentReturnTo(
            "/account-chooser",
            continuation
          ),
          { replace: true }
        );
      }
      return () => {
        active = false;
      };
    }

    if (status !== "authenticated" || !user?.id) {
      return () => {
        active = false;
      };
    }

    void (async () => {
      try {
        try {
          rememberAccount(user);
          setRememberAccountWarning("");
        } catch {
          setRememberAccountWarning(
            "This browser could not save this account to the chooser. You can still continue securely."
          );
        }

        const {
          data: authorizationData,
          error: authorizationError,
        } = await supabase.auth.oauth.getAuthorizationDetails(
          authorizationId
        );

        if (authorizationError || !authorizationData) {
          throw new Error(
            "This authorization request is invalid or has expired. Return to the application and start sign-in again."
          );
        }

        const currentConsent = await getCurrentConsent(user.id);

        if (!active) return;

        if (!currentConsent) {
          navigate(
            withOAuthConsentReturnTo(
              "/consent",
              continuation
            ),
            { replace: true }
          );
          return;
        }

        if ("redirect_url" in authorizationData) {
          window.location.assign(
            authorizationData.redirect_url
          );
          return;
        }

        setRequestState({
          key: requestKey,
          kind: "details",
          details: authorizationData,
        });
      } catch (requestError) {
        if (active) {
          setRequestState({
            key: requestKey,
            kind: "error",
            message:
              requestError instanceof Error
                ? requestError.message
                : "Unable to load this authorization request. Please try again.",
          });
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [
    accountChosen,
    authorizationId,
    baseContinuation,
    continuation,
    invalidAccountChoice,
    navigate,
    requestKey,
    retryCount,
    status,
    user,
  ]);

  async function handleDecision(
    requestedDecision: "approve" | "deny"
  ) {
    if (!authorizationId || decision) return;

    setDecision(requestedDecision);
    setDecisionError("");

    try {
      const { data, error: decisionError } =
        requestedDecision === "approve"
          ? await supabase.auth.oauth.approveAuthorization(
              authorizationId,
              { skipBrowserRedirect: true }
            )
          : await supabase.auth.oauth.denyAuthorization(
              authorizationId,
              { skipBrowserRedirect: true }
            );

      if (decisionError || !data?.redirect_url) {
        throw new Error(
          "We couldn't complete your decision. The request may have expired; return to the application and try again."
        );
      }

      window.location.assign(data.redirect_url);
    } catch (decisionError) {
      setDecisionError(
        decisionError instanceof Error
          ? decisionError.message
          : "We couldn't complete your decision. Please try again."
      );
      setDecision(null);
    }
  }

  const brandSlot = (
    <Link className="os-brand" to="/" aria-label="The OS Identity home">
      <span className="os-brand-mark" aria-hidden="true">O</span>
      <span className="os-brand-name">
        <span>The OS</span>
        <span>IDENTITY</span>
      </span>
    </Link>
  );

  if (!authorizationId || invalidAccountChoice) {
    return (
      <SplitLayout
        brandSlot={brandSlot}
        eyebrow="OAUTH AUTHORIZATION"
        headline="Authorization"
        headlineAccent="unavailable."
        description="This authorization request is missing or malformed. Return to the application and start sign-in again."
        footerLeft={<Link to="/">Back to The OS Identity</Link>}
      >
        <div className="os-card-header">
          <p className="os-eyebrow">INVALID REQUEST</p>
          <h2 className="os-card-title">Authorization request unavailable</h2>
        </div>

        <div className="os-form">
          <p className="os-alert os-alert--error" role="alert">
            This authorization request is missing or malformed. Return to the
            application and start sign-in again.
          </p>
        </div>

        <p className="os-card-meta">
          <Link className="os-link os-back-link" to="/login">
            <ArrowLeftIcon />
            Return to sign in
          </Link>
        </p>
      </SplitLayout>
    );
  }

  if (status === "loading" || status === "unauthenticated") {
    return <LoadingScreen message="Checking authorization request..." />;
  }

  if (status !== "authenticated") {
    return (
      <SplitLayout
        brandSlot={brandSlot}
        eyebrow="OAUTH AUTHORIZATION"
        headline="Additional"
        headlineAccent="verification."
        description="Complete email verification, password recovery, or security checks before continuing."
        footerLeft={<Link to="/">Back to The OS Identity</Link>}
      >
        <div className="os-card-header">
          <p className="os-eyebrow">SECURITY CHECK</p>
          <h2 className="os-card-title">Additional verification required</h2>
        </div>

        <div className="os-form">
          <p className="os-alert os-alert--info" role="alert">
            Complete email verification, password recovery, or additional
            security checks before continuing. Then restart sign-in from the
            requesting application.
          </p>
        </div>
      </SplitLayout>
    );
  }

  if (!requestState || requestState.key !== requestKey) {
    return <LoadingScreen message="Checking authorization request..." />;
  }

  if (requestState.kind === "error") {
    return (
      <SplitLayout
        brandSlot={brandSlot}
        eyebrow="OAUTH AUTHORIZATION"
        headline="Unable to"
        headlineAccent="continue."
        description="We could not load this application authorization request."
        footerLeft={<Link to="/">Back to The OS Identity</Link>}
      >
        <div className="os-card-header">
          <p className="os-eyebrow">REQUEST ERROR</p>
          <h2 className="os-card-title">Unable to continue</h2>
        </div>

        <div className="os-form">
          <p className="os-alert os-alert--error" role="alert">
            {requestState.message}
          </p>

          <Button
            variant="primary"
            fullWidth
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </Button>
        </div>

        <p className="os-card-meta">
          <Link className="os-link os-back-link" to="/login">
            <ArrowLeftIcon />
            Return to sign in
          </Link>
        </p>
      </SplitLayout>
    );
  }

  const details = requestState.details;
  const scopes = details.scope
    .split(/\s+/)
    .map((scope) => scope.trim())
    .filter(Boolean);

  return (
    <SplitLayout
      brandSlot={brandSlot}
      eyebrow="CONNECTED APP ACCESS"
      headline="Authorize"
      headlineAccent="this app."
      description="Review the identity details requested below before granting sign-in access."
      statusNote="Cross-domain OAuth consent"
      footerLeft={<Link to="/">Back to The OS Identity</Link>}
      footerRight="One sign-in across your connected apps"
    >
      <div className="os-card-header">
        <p className="os-eyebrow">THE OS IDENTITY</p>
        <h2 className="os-card-title">Authorize application</h2>
        <p className="os-card-description">
          <strong>{details.client.name}</strong> is requesting access to sign
          you in.
        </p>
      </div>

      {user?.email && (
        <div style={{ marginTop: "14px" }}>
          <Badge tone="primary">Signed in as {user.email}</Badge>
        </div>
      )}

      {rememberAccountWarning && (
        <p
          className="os-alert os-alert--info"
          role="status"
          style={{ marginTop: "14px" }}
        >
          {rememberAccountWarning}
        </p>
      )}

      <div
        className="os-alert os-alert--muted"
        style={{ marginTop: "18px", display: "grid", gap: "10px" }}
      >
        <strong style={{ color: "var(--foreground)" }}>
          Information requested
        </strong>
        {scopes.length > 0 ? (
          <ul
            style={{
              margin: 0,
              paddingLeft: "18px",
              display: "grid",
              gap: "6px",
            }}
          >
            {scopes.map((scope) => (
              <li key={scope}>
                <strong style={{ color: "var(--foreground)" }}>{scope}:</strong>{" "}
                {describeScope(scope)}
              </li>
            ))}
          </ul>
        ) : (
          <p>This application did not request identity scopes.</p>
        )}
      </div>

      <p className="os-field-hint" style={{ marginTop: "14px" }}>
        Approving shares only the identity information listed above. It does not
        grant access to the application’s product features or data.
      </p>

      <div className="os-form" style={{ marginTop: "20px" }}>
        {decisionError && (
          <p className="os-alert os-alert--error" role="alert">
            {decisionError}
          </p>
        )}

        <Button
          variant="primary"
          fullWidth
          onClick={() => void handleDecision("approve")}
          disabled={decision !== null}
          icon={decision === null ? <ArrowRightIcon /> : undefined}
        >
          {decision === "approve" ? "Approving..." : "Approve"}
        </Button>

        <Button
          variant="secondary"
          fullWidth
          onClick={() => void handleDecision("deny")}
          disabled={decision !== null}
        >
          {decision === "deny" ? "Denying..." : "Deny"}
        </Button>
      </div>
    </SplitLayout>
  );
}
