import { Link, useLocation } from "react-router-dom";
import {
  ArrowRightIcon,
  Badge,
  CheckIcon,
  SplitLayout,
} from "@os/design-system";
import { getOAuthConsentReturnToFromSearch } from "../utils/oauthContinuation";

export default function EmailVerificationSuccessPage() {
  const location = useLocation();
  const continueTo =
    getOAuthConsentReturnToFromSearch(location.search) ??
    "/account";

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
      headerLabel="CENTRAL IDENTITY"
      eyebrow="EMAIL CONFIRMED"
      headline="You are"
      headlineAccent="verified."
      description="Your email address is confirmed. Continue to review consent choices and enter your account."
      statusNote="Cross-domain identity active"
      footerLeft={<Link to="/">Back to The OS Identity</Link>}
      footerRight="One sign-in across your connected apps"
    >
      <span className="os-icon-badge" aria-hidden="true">
        <CheckIcon />
      </span>

      <div className="os-card-header">
        <p className="os-eyebrow">VERIFICATION COMPLETE</p>
        <h2 className="os-card-title">Email verified</h2>
        <p className="os-card-description">
          Your email address has been successfully verified. Continue to review
          the consent choices required before entering your account.
        </p>
      </div>

      <div style={{ marginTop: "18px" }}>
        <Badge tone="success">Email verified</Badge>
      </div>

      <div className="os-form">
        <Link className="os-btn os-btn--primary os-btn--full" to={continueTo}>
          Continue
          <ArrowRightIcon />
        </Link>
      </div>
    </SplitLayout>
  );
}
