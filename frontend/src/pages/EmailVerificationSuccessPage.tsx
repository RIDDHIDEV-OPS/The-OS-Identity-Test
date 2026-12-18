
import { Link, useLocation } from "react-router-dom";
import {
  getOAuthConsentReturnToFromSearch,
} from "../utils/oauthContinuation";

export default function EmailVerificationSuccessPage() {
  const location = useLocation();
  const continueTo =
    getOAuthConsentReturnToFromSearch(location.search) ??
    "/account";

  return (
    <main>
      <h1>The OS — Identity</h1>

      <h2>Email Verification Successful!</h2>

      <p>
        Your email address has been successfully verified.
      </p>

      <p>
        Continue to review the consent choices required
        before entering your account.
      </p>

      <p role="status">
        ✓ Email verified
      </p>

      <Link to={continueTo}>
        Continue
      </Link>
    </main>
  );
}
