# The OS Identity — Cross-Subdomain SSO

Central identity provider, OAuth 2.0 / OIDC consent portal, and account management hub for **The OS** multi-app ecosystem, built with React, Vite, UnoCSS, Express, Supabase Auth, and a shared `@os/design-system` (**Paper & Vermilion**).

## Live Deployment

- **Production App (Vercel):** https://the-os-identity-test.vercel.app/
- **Repository:** https://github.com/RIDDHIDEV-OPS/The-OS-Identity-Test

---

## Architecture Overview

| Layer | Stack & Role |
|---|---|
| **Frontend (`frontend/`)** | React 19, TypeScript, React Router v7, Vite 8, UnoCSS (`preflight: false`), Supabase JS (`PKCE` + cross-browser `token_hash` verification), consuming `@os/design-system` |
| **Design System (`packages/design-system/`)** | Centralized `@os/design-system` package with Paper & Vermilion tokens, light/dark/brand themes, base/component/pattern CSS, React UI primitives, layouts (`SplitLayout`, `LoadingScreen`, `AppShell`, `DashboardLayout`, `WorkspaceLayout`), icons, hooks, and design registry |
| **Backend (`backend/`)** | Express 5, TypeScript, Helmet, CORS, `express-rate-limit`, Supabase service-role RPCs (`/auth/account-exists`, `/auth/connected-apps`, `/v1/apps/:clientId/session-events`, `/health/oidc`) |
| **Database (`supabase/`)** | Supabase Postgres migrations for user consent events, identity account lookup RPC, connected OAuth apps history, and app session status bridge |
| **Deployment (`vercel.json`)** | Vercel Services configuration deploying `frontend` and `backend` together in one Vercel project |

---

## Repository File Structure

```text
cross-subdomain-sso-main/
├── .github/
│   ├── extensions/cross-subdomain-sso-journey/   # Journey visualization extension
│   └── workflows/ci.yml                          # GitHub Actions CI (frontend + backend builds)
├── .gitignore
├── README.md                                     # Project documentation & live deployment link
├── vercel.json                                   # Vercel Services routing (frontend + backend)
│
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   └── src/
│       ├── app.ts                                # Express app, security headers, CORS, API routes
│       ├── server.ts                             # Local listener & Vercel Express default export
│       ├── config/
│       │   └── supabase.ts                       # Public + service-role Supabase clients & OIDC URLs
│       └── services/
│           ├── appSessionStatus.service.ts       # App session presence ingestion & validation
│           └── oidc.service.ts                   # Supabase OIDC discovery helper
│
├── frontend/
│   ├── index.html                                # Google Fonts (Geist, Geist Mono, Instrument Serif)
│   ├── package.json
│   ├── package-lock.json
│   ├── eslint.config.js
│   ├── tsconfig.json
│   ├── tsconfig.app.json                         # Path aliases for @os/design-system
│   ├── tsconfig.node.json
│   ├── uno.config.ts                             # UnoCSS theme tokens & shortcuts
│   ├── vite.config.ts                            # Vite + UnoCSS + @os/design-system resolve alias
│   ├── README.md                                 # Auth, consent, OAuth & verification flow notes
│   ├── STYLING.md                                # Paper & Vermilion design guidelines
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   └── src/
│       ├── main.tsx                              # Loads index.css, @os/design-system/styles.css, UnoCSS
│       ├── index.css                             # Global root typography & legacy base styles
│       ├── App.tsx                               # Route definitions & PlaceholderPage
│       ├── App.css
│       ├── components/
│       │   ├── ConsentGate.tsx                   # Requires accepted consent before /account
│       │   ├── GuestRoute.tsx                    # Redirects authenticated/MFA/recovery sessions
│       │   └── ProtectedRoute.tsx                # Enforces verified session & MFA assurance
│       ├── config/
│       │   └── supabase.ts                       # Browser Supabase client (PKCE) & recovery tracking
│       ├── consent/
│       │   └── policies.ts                       # Versioned policy definitions
│       ├── context/
│       │   ├── AuthContext.ts
│       │   └── AuthProvider.tsx
│       ├── hooks/
│       │   └── useAuth.ts
│       ├── pages/
│       │   ├── LandingPage.tsx / .css            # Public overview landing page (/)
│       │   ├── LoginPage.tsx / .css              # Sign-in page (/login)
│       │   ├── SignupPage.tsx                    # Registration page (/signup)
│       │   ├── AccountChooserPage.tsx            # Multi-account picker (/account-chooser)
│       │   ├── PasswordSignInPage.tsx            # Password step (/auth/password)
│       │   ├── ForgotPasswordPage.tsx / .css     # Password reset request (/forgot-password)
│       │   ├── ResetPasswordPage.tsx / .css      # Password reset completion (/auth/reset-password)
│       │   ├── VerificationPendingPage.tsx       # Resend verification & cooldown (/auth/verification-pending)
│       │   ├── AuthCallbackPage.tsx              # Token-hash & PKCE callback (/auth/callback)
│       │   ├── EmailVerificationSuccessPage.tsx  # Verified confirmation (/auth/verification-success)
│       │   ├── ConsentPage.tsx / .css            # Shared policy consent viewer (/consent)
│       │   ├── OAuthConsentPage.tsx              # OAuth 2.0 app authorization (/oauth/consent)
│       │   └── AccountPage.tsx / .css            # Account & connected apps dashboard (/account)
│       ├── services/
│       │   ├── auth.service.ts
│       │   ├── connectedApps.service.ts
│       │   ├── consent.service.ts
│       │   ├── identityAccountLookup.service.ts
│       │   └── rememberedAccounts.service.ts
│       ├── types/
│       │   └── auth.types.ts
│       └── utils/
│           └── oauthContinuation.ts
│
├── packages/
│   └── design-system/                            # @os/design-system shared UI & CSS architecture
│       ├── package.json
│       ├── tsconfig.json
│       ├── index.ts
│       ├── tokens/                               # colors, typography, spacing, radius, shadows, sizing, motion
│       ├── themes/                               # light.css, dark.css, brand.css
│       ├── styles/
│       │   ├── index.css, globals.css, reset.css, utilities.css
│       │   ├── components/                       # badges, buttons, cards, dialogs, forms, navigation, tables
│       │   └── patterns/                         # dashboard, detail-view, page, sidebar, toolbar
│       ├── components/                           # badge, button, card, checkbox, data-table, dialog, dropdown, input, select, tabs, tooltip
│       ├── patterns/                             # approval-panel, detail-panel, empty-state, filter-bar, page-header, search-panel
│       ├── layouts/                              # app-shell, dashboard-layout, split-layout (+ LoadingScreen), workspace-layout
│       ├── registry/                             # Categorized design system & component metadata
│       ├── icons/
│       ├── hooks/
│       └── types/
│
├── docs/
│   └── css-specs/                                # CSS architecture & migration guides
│       ├── README.md
│       ├── 00-SSO_Pages_Audit_And_Index.md
│       ├── 01-login-page.md
│       ├── Common_CSS_And_Layout_Guide.md
│       ├── Forgot_password_page_CSS_Define.md
│       ├── Login_page_CSS_Define.md
│       └── Not_in_this_layout_files.md
│
└── supabase/
    ├── config.jsonc
    └── migrations/
        ├── 20261128203255_remote_schema.sql
        ├── 20261130172000_create_user_consent_events.sql
        ├── 20261205010000_add_identity_account_lookup.sql
        ├── 20261205140500_list_connected_oauth_apps.sql
        ├── 20261205164700_list_oauth_app_connection_history.sql
        └── 20261205182523_add_app_session_status_bridge.sql
```

---

## Frontend Routes

| Route | Component | Purpose |
|---|---|---|
| `/` | `LandingPage` | Service overview & entry point |
| `/login` | `LoginPage` | Email/password sign-in |
| `/signup` | `SignupPage` | Account creation with 12+ character password validation |
| `/account-chooser` | `AccountChooserPage` | Switch or choose remembered/active accounts or look up email |
| `/auth/password` | `PasswordSignInPage` | Password entry for selected account |
| `/forgot-password` | `ForgotPasswordPage` | Request password reset email |
| `/auth/reset-password` | `ResetPasswordPage` | Complete password recovery |
| `/auth/verification-pending` | `VerificationPendingPage` | 60-second cooldown verification email resend |
| `/auth/callback` | `AuthCallbackPage` | Verify `token_hash` or PKCE callback |
| `/auth/verification-success` | `EmailVerificationSuccessPage` | Post-verification continuation |
| `/consent` | `ConsentPage` | Required & optional policy consent gate |
| `/oauth/consent` | `OAuthConsentPage` | Approve/deny third-party OAuth app scopes |
| `/account` | `AccountPage` | Authenticated profile, consent preferences & connected apps |
| `/mfa` | `PlaceholderPage` | Multi-factor authentication placeholder |

---

## Backend API Endpoints

| Method & Path | Purpose |
|---|---|
| `GET /` | Service metadata JSON (`status: "running"`) |
| `GET /health` | Service health check |
| `GET /health/oidc` | Verifies Supabase Auth OpenID Connect discovery |
| `POST /auth/account-exists` | Rate-limited email existence lookup (`identity_account_exists` RPC) |
| `GET /auth/connected-apps` | Authenticated user's OAuth app connections & live session presence |
| `POST /v1/apps/:clientId/session-events` | App session telemetry (`session.started`, `session.heartbeat`, `session.activity`, `session.ended`) |

---

## Environment Variables

### Frontend (`frontend/.env`)
```env
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_APP_URL=http://localhost:5173
VITE_API_URL=http://127.0.0.1:3001
```

### Backend (`backend/.env`)
```env
PORT=3001
FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
```

---

## Local Development

```bash
# Install dependencies
npm --prefix backend ci
npm --prefix frontend ci

# Start backend (http://127.0.0.1:3001)
npm --prefix backend run dev

# Start frontend (http://localhost:5173)
npm --prefix frontend run dev
```

### Build & Lint Checks
```bash
npm --prefix backend run typecheck
npm --prefix backend run build
npm --prefix frontend run lint
npm --prefix frontend run build
```
