
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from "react-router-dom";

// Central authentication infrastructure.
import AuthProvider from "./context/AuthProvider";
import GuestRoute from "./components/GuestRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import ConsentGate from "./components/ConsentGate";

// Authentication pages.
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import VerificationPendingPage from "./pages/VerificationPendingPage";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import EmailVerificationSuccessPage from "./pages/EmailVerificationSuccessPage";
import ConsentPage from "./pages/ConsentPage";
import OAuthConsentPage from "./pages/OAuthConsentPage";
import AccountChooserPage from "./pages/AccountChooserPage";
import PasswordSignInPage from "./pages/PasswordSignInPage";
import LandingPage from "./pages/LandingPage";

// Protected account management page.
import AccountPage from "./pages/AccountPage";

// Temporary placeholder for upcoming interfaces.
function PlaceholderPage({ title }: { title: string }) {
  return (
    <main>
      <h1>The OS — Identity</h1>
      <h2>{title}</h2>
      <p>This screen is under development.</p>

      <nav>
        <Link to="/login">Login</Link>
        {" | "}
        <Link to="/signup">Sign Up</Link>
        {" | "}
        <Link to="/account">Account</Link>
      </nav>
    </main>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public service landing page */}
          <Route path="/" element={<LandingPage />} />

          <Route
            path="/account-chooser"
            element={<AccountChooserPage />}
          />

          <Route
            path="/auth/password"
            element={<PasswordSignInPage />}
          />

          {/* Public authentication routes */}
          <Route
            path="/login"
            element={<LoginPage />}
          />

          <Route
            path="/signup"
            element={<SignupPage />}
          />

          <Route
            path="/auth/verification-pending"
            element={
              <GuestRoute>
                <VerificationPendingPage />
              </GuestRoute>
            }
          />

          <Route
            path="/forgot-password"
            element={<ForgotPasswordPage />}
          />

          {/* Password recovery route */}
          <Route
            path="/auth/reset-password"
            element={<ResetPasswordPage />}
          />

          {/* Authentication callback */}
          <Route
            path="/auth/callback"
            element={<AuthCallbackPage />}
          />

          {/* Email verification success */}
          <Route
            path="/auth/verification-success"
            element={
              <ProtectedRoute>
                <EmailVerificationSuccessPage />
              </ProtectedRoute>
            }
          />

          {/* Required and versioned consent flow */}
          <Route
            path="/consent"
            element={
              <ProtectedRoute>
                <ConsentPage />
              </ProtectedRoute>
            }
          />

          {/* MFA verification route */}
          <Route
            path="/mfa"
            element={
              <ProtectedRoute mode="mfa">
                <PlaceholderPage
                  title="Multi-Factor Authentication"
                />
              </ProtectedRoute>
            }
          />

          {/* OAuth client authorization and consent */}
          <Route
            path="/oauth/consent"
            element={<OAuthConsentPage />}
          />

          {/* Protected account management route */}
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <ConsentGate>
                  <AccountPage />
                </ConsentGate>
              </ProtectedRoute>
            }
          />

          {/* Fallback route */}
          <Route
            path="*"
            element={
              <PlaceholderPage
                title="Page Not Found"
              />
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
