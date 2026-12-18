# SSO CSS Specs — Folder Index & Full Codebase Layout Audit

All CSS specifications, reusable definitions, and codebase audit docs are managed in `docs/css-specs/`:

| File | Purpose |
|---|---|
| `00-SSO_Pages_Audit_And_Index.md` | Folder index + full audit of every route, page, and guard component in `frontend/src/` |
| `Common_CSS_And_Layout_Guide.md` | All common tokens, fonts, backgrounds, layout rules, class mappings, and `@media` queries shared across the auth shell |
| `Login_page_CSS_Define.md` | Reusable `.os-auth-*` CSS stylesheet, JSX skeleton, and UnoCSS token mapping |
| `01-login-page.md` | Page-specific CSS & layout specification for `/login` (`LoginPage.tsx` + `LoginPage.css`) |
| `Forgot_password_page_CSS_Define.md` | Page-specific CSS & layout specification for `/forgot-password` (`ForgotPasswordPage.tsx` + `ForgotPasswordPage.css`) |

*(Note: This workspace snapshot does not contain a `.git` history folder; the audit below covers 100% of routes and files in `frontend/src/App.tsx`, `frontend/src/pages/`, and `frontend/src/components/`.)*

---

## Summary: Layout Status Across All SSO Pages

### 1. Already Using the 2-Column Paper & Vermilion Auth Shell (3 Pages)
These pages already implement the exact warm paper (`#faf6ee`), `64px` grid, radial glow, left editorial hero, and right frosted card layout:

| Route | Component | Stylesheet | Notes |
|---|---|---|---|
| `/login` | `frontend/src/pages/LoginPage.tsx` | `LoginPage.css` (`.identity-login-*`) | Auto-height card, password toggle, divider, sans footer |
| `/forgot-password` | `frontend/src/pages/ForgotPasswordPage.tsx` | `ForgotPasswordPage.css` (`.identity-recovery-*`) | `min-height: 606px` card, spinner, mail icon, mono footer |
| `/auth/reset-password` | `frontend/src/pages/ResetPasswordPage.tsx` | `ResetPasswordPage.css` (`.identity-reset-*`) | `min-height: 606px` card, spinner, check/lock icons, mono footer |

*(Recommended cleanup: extract their duplicated CSS into one shared stylesheet so they stop duplicating ~450 lines each.)*

---

### 2. Using Paper & Vermilion Palette, Different Layout (3 Pages)
These pages already use Paper & Vermilion tokens/fonts, but intentionally have **non-auth-card layouts** rather than the 2-column login/recovery split:

| Route | Component | Stylesheet | Current Layout |
|---|---|---|---|
| `/` | `frontend/src/pages/LandingPage.tsx` | `LandingPage.css` + UnoCSS | Public marketing/overview page with top nav, hero + ecosystem diagram, feature sections, footer |
| `/account` | `frontend/src/pages/AccountPage.tsx` | `AccountPage.css` (`.identity-account-page`) | 2-column `1120px` authenticated dashboard with `64px` fixed grid |
| `/consent` | `frontend/src/pages/ConsentPage.tsx` | `ConsentPage.css` (`.consent-page`) | `100dvh` tabbed legal policy viewer & consent gate |

---

### 3. NOT in the Same Layout — Pages That Need Changes (8 Page Views + 3 Route Guards)

#### Group A — Legacy Purple / Dark-Mode `index.css` Layout (2 Pages)
These pages still use the old `.account-chooser` styles in `frontend/src/index.css` (`#7c20c9` purple buttons, `system-ui` font, `@media (prefers-color-scheme: dark)`):

| Route | Component | Current Styling | Changes Needed |
|---|---|---|---|
| `/account-chooser` | `frontend/src/pages/AccountChooserPage.tsx` | `.account-chooser`, `.account-list`, `.account-primary-action` (`index.css`) | Migrate to Paper & Vermilion `.os-auth-*` shell + style account profile cards, remove/forget button, and email lookup input |
| `/auth/password` | `frontend/src/pages/PasswordSignInPage.tsx` | `.account-chooser`, `.account-password-form` (`index.css`) | Migrate to Paper & Vermilion `.os-auth-*` shell + selected-identity pill/header + password toggle |

#### Group B — Completely Unstyled Raw HTML (6 Page Views)
These pages have **no page CSS file and no Paper & Vermilion or UnoCSS classes**—they render raw `<main>`, `<h1>`, `<br />`, `<hr />`, and `style={{ color: "red" }}`:

| Route | Component | Current Styling | Changes Needed |
|---|---|---|---|
| `/signup` | `frontend/src/pages/SignupPage.tsx` | Unstyled `<main>` + `<br />` + `style={{ color: "red" }}` | Migrate to 2-column `.os-auth-*` shell (first/last name, email, password, confirm password, inline error, link to login) |
| `/auth/verification-pending` | `frontend/src/pages/VerificationPendingPage.tsx` | Unstyled `<main>` + `<hr />` + `style={{ color: "red" }}` | Migrate to `.os-auth-*` shell with countdown badge, resend button, status banner, and back link |
| `/auth/verification-success` | `frontend/src/pages/EmailVerificationSuccessPage.tsx` | Unstyled `<main>` | Migrate to `.os-auth-*` shell with success icon badge, verified pill, and primary `Continue` CTA |
| `/auth/callback` | `frontend/src/pages/AuthCallbackPage.tsx` | Unstyled `<main>` + `style={{ color: "red" }}` | Migrate to `.os-auth-*` shell with loading spinner (`os-auth-spinner`) and error alert + `Return to sign in` link |
| `/oauth/consent` | `frontend/src/pages/OAuthConsentPage.tsx` | Unstyled `<main>` | Migrate to `.os-auth-*` shell (or dedicated OAuth card) showing requesting app name, requested scopes list, Approve/Deny actions, and loading/error states |
| `/mfa` & `*` (404) | `PlaceholderPage` in `frontend/src/App.tsx` | Unstyled `<main>` + `<nav>` | Replace/wrap with `.os-auth-*` shell (and build real MFA UI when ready) |

#### Group C — Route Guard Fallback Screens (3 Components)
These wrappers render raw unstyled `<main>` during session/consent checks or error/unverified states:

| Component | File | Unstyled Fallback States |
|---|---|---|
| `ProtectedRoute` | `frontend/src/components/ProtectedRoute.tsx` | `loading`, `unverified`, `error`, and unexpected fallback `<main>` blocks |
| `GuestRoute` | `frontend/src/components/GuestRoute.tsx` | `loading` `<main>` block |
| `ConsentGate` | `frontend/src/components/ConsentGate.tsx` | `loading` and `error` `<main>` blocks |
