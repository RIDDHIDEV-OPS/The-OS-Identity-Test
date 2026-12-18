import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getCurrentConsent } from "../services/consent.service";

interface ConsentGateProps {
  children: ReactNode;
}

type ConsentStatus = "loading" | "accepted" | "required" | "error";

export default function ConsentGate({
  children,
}: ConsentGateProps) {
  const { user } = useAuth();
  const [status, setStatus] =
    useState<ConsentStatus>("loading");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    if (!user?.id) {
      return () => {
        active = false;
      };
    }

    void getCurrentConsent(user.id)
      .then((consent) => {
        if (active) {
          setStatus(consent ? "accepted" : "required");
        }
      })
      .catch(() => {
        if (active) {
          setStatus("error");
        }
      });

    return () => {
      active = false;
    };
  }, [retryCount, user?.id]);

  if (status === "loading") {
    return (
      <main>
        <h1>The OS — Identity</h1>
        <h2>Checking consent preferences</h2>
        <p role="status">Please wait...</p>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main>
        <h1>The OS — Identity</h1>
        <h2>Unable to verify consent</h2>
        <p role="alert">
          Account access is blocked until your consent status
          can be confirmed. Please try again.
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("loading");
            setRetryCount((count) => count + 1);
          }}
        >
          Try again
        </button>
      </main>
    );
  }

  if (status === "required") {
    return <Navigate to="/consent" replace />;
  }

  return <>{children}</>;
}
