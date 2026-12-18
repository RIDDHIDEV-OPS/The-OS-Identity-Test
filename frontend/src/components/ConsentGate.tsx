import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  Button,
  LoadingScreen,
  SplitLayout,
} from "@os/design-system";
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
    return <LoadingScreen message="Checking consent preferences..." />;
  }

  if (status === "error") {
    return (
      <SplitLayout
        brandSlot={
          <Link className="os-brand" to="/" aria-label="The OS Identity home">
            <span className="os-brand-mark" aria-hidden="true">O</span>
            <span className="os-brand-name">
              <span>The OS</span>
              <span>IDENTITY</span>
            </span>
          </Link>
        }
        eyebrow="CONSENT CHECK"
        headline="Unable to"
        headlineAccent="verify consent."
        description="Account access is paused until your shared policy consent status can be confirmed."
        footerLeft={<Link to="/">Back to The OS Identity</Link>}
      >
        <div className="os-card-header">
          <p className="os-eyebrow">CONSENT GATE</p>
          <h2 className="os-card-title">Unable to verify consent</h2>
          <p className="os-card-description">
            Account access is blocked until your consent status can be
            confirmed. Please try again.
          </p>
        </div>

        <div className="os-form">
          <Button
            variant="primary"
            fullWidth
            onClick={() => {
              setStatus("loading");
              setRetryCount((count) => count + 1);
            }}
          >
            Try again
          </Button>
        </div>
      </SplitLayout>
    );
  }

  if (status === "required") {
    return <Navigate to="/consent" replace />;
  }

  return <>{children}</>;
}
