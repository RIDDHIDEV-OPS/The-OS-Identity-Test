import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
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

  if (!authorizationId || invalidAccountChoice) {
    return (
      <main>
        <h1>The OS — Identity</h1>
        <h2>Authorization request unavailable</h2>
        <p role="alert">
          This authorization request is missing or malformed.
          Return to the application and start sign-in again.
        </p>
        <Link to="/login">Return to sign in</Link>
      </main>
    );
  }

  if (status === "loading" || status === "unauthenticated") {
    return (
      <main>
        <h1>The OS — Identity</h1>
        <h2>Checking authorization request</h2>
        <p role="status">Please wait...</p>
      </main>
    );
  }

  if (status !== "authenticated") {
    return (
      <main>
        <h1>The OS — Identity</h1>
        <h2>Additional verification required</h2>
        <p role="alert">
          Complete email verification, password recovery, or
          additional security checks before continuing. Then
          restart sign-in from the requesting application.
        </p>
      </main>
    );
  }

  if (!requestState || requestState.key !== requestKey) {
    return (
      <main>
        <h1>The OS — Identity</h1>
        <h2>Checking authorization request</h2>
        <p role="status">Please wait...</p>
      </main>
    );
  }

  if (requestState.kind === "error") {
    return (
      <main>
        <h1>The OS — Identity</h1>
        <h2>Unable to continue</h2>
        <p role="alert">{requestState.message}</p>
        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
        >
          Try again
        </button>
        <p>
          <Link to="/login">Return to sign in</Link>
        </p>
      </main>
    );
  }

  const details = requestState.details;
  const scopes = details.scope
    .split(/\s+/)
    .map((scope) => scope.trim())
    .filter(Boolean);

  return (
    <main>
      <h1>The OS — Identity</h1>
      <h2>Authorize application</h2>

      <p>
        <strong>{details.client.name}</strong> is requesting
        access to sign you in.
      </p>

      {user?.email && (
        <p>
          You are signed in as <strong>{user.email}</strong>.
        </p>
      )}

      {rememberAccountWarning && (
        <p role="status">{rememberAccountWarning}</p>
      )}

      <h3>Information requested</h3>
      {scopes.length > 0 ? (
        <ul>
          {scopes.map((scope) => (
            <li key={scope}>
              <strong>{scope}</strong>: {describeScope(scope)}
            </li>
          ))}
        </ul>
      ) : (
        <p>This application did not request identity scopes.</p>
      )}

      <p>
        Approving shares only the identity information listed
        above. It does not grant access to the application’s
        product features or data.
      </p>

      {decisionError && (
        <p role="alert">{decisionError}</p>
      )}

      <div>
        <button
          type="button"
          onClick={() => void handleDecision("approve")}
          disabled={decision !== null}
        >
          {decision === "approve" ? "Approving..." : "Approve"}
        </button>
        <button
          type="button"
          onClick={() => void handleDecision("deny")}
          disabled={decision !== null}
        >
          {decision === "deny" ? "Denying..." : "Deny"}
        </button>
      </div>
    </main>
  );
}
