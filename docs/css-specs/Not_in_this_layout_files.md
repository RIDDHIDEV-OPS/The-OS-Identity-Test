# CSS Specifications & SSO Layout Migration Guide

This directory contains the CSS definitions, common layout architecture, and full-app page audit for **The OS Identity** (`cross-subdomain-sso`).

---

## 1. Documentation Files in This Folder

| Document | Description |
|---|---|
| [`README.md`](./README.md) | Folder overview, links to all CSS specs, and full list of pages to migrate |
| [`00-SSO_Pages_Audit_And_Index.md`](./00-SSO_Pages_Audit_And_Index.md) | Detailed audit of all routes, pages, stylesheets, and route-guard components |
| [`Common_CSS_And_Layout_Guide.md`](./Common_CSS_And_Layout_Guide.md) | All shared tokens, fonts, backgrounds, structure, class mapping, transitions, and `@media` queries across `/login` and `/forgot-password` |
| [`Login_page_CSS_Define.md`](./Login_page_CSS_Define.md) | Reusable `.os-auth-*` CSS stylesheet, JSX skeleton, and UnoCSS token mapping |
| [`01-login-page.md`](./01-login-page.md) | Page-specific CSS & layout breakdown for `/login` (`LoginPage.tsx` + `LoginPage.css`) |
| [`Forgot_password_page_CSS_Define.md`](./Forgot_password_page_CSS_Define.md) | Page-specific CSS & layout breakdown for `/forgot-password` (`ForgotPasswordPage.tsx` + `ForgotPasswordPage.css`) |

---

## 2. Pages NOT in the Same Layout (Pages That Need Changes)

### A. Legacy Purple / Dark-Mode Layout (`frontend/src/index.css` `.account-chooser`)
1. **Account Chooser** — [`AccountChooserPage.tsx`](../../frontend/src/pages/AccountChooserPage.tsx) (`/account-chooser`)
2. **Password Sign-In** — [`PasswordSignInPage.tsx`](../../frontend/src/pages/PasswordSignInPage.tsx) (`/auth/password`)

### B. Unstyled Raw HTML Pages (No Paper & Vermilion Layout/CSS)
3. **Sign Up** — [`SignupPage.tsx`](../../frontend/src/pages/SignupPage.tsx) (`/signup`)
4. **Verification Pending** — [`VerificationPendingPage.tsx`](../../frontend/src/pages/VerificationPendingPage.tsx) (`/auth/verification-pending`)
5. **Email Verification Success** — [`EmailVerificationSuccessPage.tsx`](../../frontend/src/pages/EmailVerificationSuccessPage.tsx) (`/auth/verification-success`)
6. **Auth Callback** — [`AuthCallbackPage.tsx`](../../frontend/src/pages/AuthCallbackPage.tsx) (`/auth/callback`)
7. **OAuth Consent** — [`OAuthConsentPage.tsx`](../../frontend/src/pages/OAuthConsentPage.tsx) (`/oauth/consent`)
8. **MFA & 404 Fallback (`PlaceholderPage`)** — [`App.tsx`](../../frontend/src/App.tsx) (`/mfa`, `*`)

### C. Unstyled Route-Guard Fallbacks (Render Raw `<main>` States)
9. **Protected Route** — [`ProtectedRoute.tsx`](../../frontend/src/components/ProtectedRoute.tsx) (`loading`, `unverified`, `error`, fallback)
10. **Guest Route** — [`GuestRoute.tsx`](../../frontend/src/components/GuestRoute.tsx) (`loading`)
11. **Consent Gate** — [`ConsentGate.tsx`](../../frontend/src/components/ConsentGate.tsx) (`loading`, `error`)

---

## 3. Pages Already Using Paper & Vermilion (Reference)

### Same 2-Column Auth Shell (3 Pages)
- **Login** — [`LoginPage.tsx`](../../frontend/src/pages/LoginPage.tsx) + [`LoginPage.css`](../../frontend/src/pages/LoginPage.css) (`/login`)
- **Forgot Password** — [`ForgotPasswordPage.tsx`](../../frontend/src/pages/ForgotPasswordPage.tsx) + [`ForgotPasswordPage.css`](../../frontend/src/pages/ForgotPasswordPage.css) (`/forgot-password`)
- **Reset Password** — [`ResetPasswordPage.tsx`](../../frontend/src/pages/ResetPasswordPage.tsx) + [`ResetPasswordPage.css`](../../frontend/src/pages/ResetPasswordPage.css) (`/auth/reset-password`)

### Different Layout, Same Paper & Vermilion Palette (3 Pages)
- **Landing** — [`LandingPage.tsx`](../../frontend/src/pages/LandingPage.tsx) + [`LandingPage.css`](../../frontend/src/pages/LandingPage.css) (`/`)
- **Account Dashboard** — [`AccountPage.tsx`](../../frontend/src/pages/AccountPage.tsx) + [`AccountPage.css`](../../frontend/src/pages/AccountPage.css) (`/account`)
- **Consent Gate Viewer** — [`ConsentPage.tsx`](../../frontend/src/pages/ConsentPage.tsx) + [`ConsentPage.css`](../../frontend/src/pages/ConsentPage.css) (`/consent`)
