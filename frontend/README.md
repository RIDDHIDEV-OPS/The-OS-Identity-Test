# React + TypeScript + Vite

## Cross-browser signup confirmation

Signup confirmation uses a one-time Supabase token hash so the email link can be completed in a different browser or on another device. Keep PKCE enabled for normal sign-in.

In the Supabase Dashboard, open **Authentication → Email Templates → Confirm signup** and use a link that sends `{{ .TokenHash }}` directly to the configured callback, rather than `{{ .ConfirmationURL }}`:

```html
<h2>Confirm your signup</h2>
<p>Verify your email address:</p>
<p>
  <a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=signup">
    Confirm email
  </a>
</p>
```

`signUp` and verification resends always supply a `returnTo` query parameter on `{{ .RedirectTo }}` so the email template can append its token parameters with `&amp;`. The value is empty for ordinary signup and contains only a validated internal OAuth continuation when signup started from an OAuth request. Set `VITE_APP_URL` to the deployed HTTPS frontend origin and allow the callback URL, including its query string, in Supabase's redirect URL settings. For local development, a pattern such as `http://localhost:5173/auth/callback**` allows the continuation query. Do not send the signup confirmation through the default PKCE confirmation URL when using this flow.

The callback consumes and removes the one-time token hash from the URL, then verifies it with `verifyOtp`. Token hashes are single-use; expired or previously consumed links require a new confirmation email.

Password recovery also uses a one-time token hash so a reset link works in a different browser. In Supabase, open **Authentication → Email Templates → Reset Password** and link directly to the configured redirect URL:

```html
<h2>Reset your password</h2>
<p>Follow this link to choose a new password:</p>
<p>
  <a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=recovery">
    Reset password
  </a>
</p>
```

`requestPasswordReset` always supplies a `returnTo` query parameter on `{{ .RedirectTo }}` so the email template can append its token parameters with `&amp;`. The value is empty except when password recovery began during an OAuth continuation. Add the callback URL, including its query string, to Supabase's allowed redirect URLs (for local development, a pattern such as `http://localhost:5173/auth/reset-password**`). Keep PKCE enabled for regular sign-in; the recovery token hash is verified by the reset page and is single-use.

Signup responses for new and existing email addresses use the same neutral verification-pending screen. Login errors use the same generic message, with an explicit verification-options action that lets the user request an email without automatically sending one on a failed login. Resends use a 60-second client-side cooldown; Supabase's server-side email rate limits remain authoritative. The verification-success route is protected and requires a validated, confirmed session.

The root and `/account-chooser` routes show the account chooser. For an OAuth request, `/oauth/consent` sends the user through this chooser before continuing, even when a session is already active. The active Supabase session is labeled **Already signed in**; remembered profiles are labeled **Signed out** and require a password. Remembered profiles are convenience metadata stored in browser `localStorage` only—never credentials or session tokens—and can be removed from the device. Selecting the active session continues with that identity; selecting a remembered profile or entering another email opens the password screen. Entered email addresses are passed in router state, not in the URL. Creating a new account first signs out the current local session.

The OAuth continuation is restricted to the internal `/oauth/consent?authorization_id=...` path and is carried through sign-in, signup verification, password recovery, and shared consent. The account-choice marker only controls this UI flow; Supabase session validation and OAuth authorization remain authoritative. Authenticated users who visit `/login` or `/signup` normally go to the account page, while explicit account-switch and create-account actions can use those forms. Users who need MFA go to the MFA route, and password-recovery sessions go to the password-reset route.

The chooser checks a submitted email through the central backend's rate-limited `POST /auth/account-exists` endpoint. Apply `supabase/migrations/20261205010000_add_identity_account_lookup.sql` to the central Supabase project and configure `SUPABASE_SERVICE_ROLE_KEY` only in `backend/.env`; never expose it as a `VITE_` variable. `VITE_API_URL` must point to the backend, and production deployments must set `FRONTEND_ORIGINS` to the central frontend origin(s). A negative result offers account creation with the email prefilled; a lookup outage shows a retryable error instead of treating the email as unregistered. This preflight intentionally reveals account existence to the submitting user. The included limiter is process-local; production deployments with multiple backend instances should also enforce a shared rate limit or edge/WAF control.

## App session presence

The central API accepts verified app-session events at `POST /v1/apps/:clientId/session-events`. The migration is `supabase/migrations/20261205182523_add_app_session_status_bridge.sql`. From the repository root, check `supabase migration list --remote` and preview `supabase db push --remote --dry-run` before deploying. Only run `supabase db push --remote` if the preview contains migrations that still need to be applied; older migrations may already have been run manually in the dashboard and must not be blindly pushed again. If applying this migration through the SQL Editor instead, run the file's full SQL once, then record it with `supabase migration repair 20261205182523 --status applied --remote` so future pushes do not try it again. Register each reporting OAuth app in `public.identity_app_integrations` with its OAuth client UUID, Supabase project URL, publishable key, and the exact `auth.identities.provider` value used for the central OIDC identity. The registry is service-role-only; never put the central service-role key in an app.

The bridge verifies the app access token against that app's registered Supabase project and derives the central user ID from the matching provider identity's `identity_data.sub`; it does not accept a user ID, email, or central subject from the browser. The app's publishable key and client UUID are public configuration, not credentials. The app URL is restricted to a Supabase-hosted HTTPS project URL.

For Marketing OS, set `VITE_IDENTITY_API_URL` and `VITE_IDENTITY_OAUTH_CLIENT_ID` from its `.env.example`. The client UUID is `auth.oauth_clients.id` in Central Identity. To find the provider value in Marketing OS's Supabase SQL editor, inspect `auth.identities.provider` for a user who signed in through The OS Identity, then enter that exact value in the central integration registry. The API's default local CORS list includes `http://127.0.0.1:7001` and `http://localhost:7001`; production must add the app origin to `FRONTEND_ORIGINS`.

Use these queries in the respective Supabase SQL editors to retrieve the configuration values:

```sql
-- Central Identity project
SELECT id, client_name
FROM auth.oauth_clients
WHERE client_name ILIKE '%Marketing OS%';

-- Marketing OS project; run after a successful Central Identity sign-in
SELECT DISTINCT provider
FROM auth.identities
WHERE provider ILIKE '%the-os-identity%';
```

Insert or update the central registry row with the returned OAuth client UUID, Marketing OS Supabase project URL and publishable key, and the exact provider value:

```sql
INSERT INTO public.identity_app_integrations (
  oauth_client_id,
  supabase_url,
  supabase_publishable_key,
  identity_provider
)
VALUES (
  '<central-oauth-client-uuid>'::uuid,
  'https://<marketing-project-ref>.supabase.co',
  '<marketing-publishable-key>',
  '<identity-provider-value>'
)
ON CONFLICT (oauth_client_id) DO UPDATE
SET supabase_url = EXCLUDED.supabase_url,
    supabase_publishable_key = EXCLUDED.supabase_publishable_key,
    identity_provider = EXCLUDED.identity_provider,
    enabled = true,
    updated_at = now();
```

Marketing OS reports a session start, activity (at most once per five minutes), hourly heartbeat, and explicit local sign-out. Presence is Active when any live session had activity within two hours; otherwise it is Idle while a heartbeat is less than three hours old; it becomes Offline after explicit sign-out or three hours without a heartbeat. Multiple sessions are aggregated per app. Remote sign-out is not implemented.

The account page's Connected Ecosystem section lists apps the user has authorized at least once, with the authorization date, scopes, and current Connected/Disconnected status. Apply `supabase/migrations/20261205164700_list_oauth_app_connection_history.sql` to the central Supabase project. The authenticated frontend calls `GET /auth/connected-apps` with its access token; the backend validates the token and queries only that user's OAuth consent records using its server-only Supabase secret. Revoked grants remain listed as Disconnected. This shows authorization connections, not client-side app sign-in history or product membership.

## OAuth authorization

The central `/oauth/consent` route handles Supabase OAuth Server authorization requests. It loads the requesting app and scopes using `getAuthorizationDetails`, requires current shared policy consent, and submits approval or denial through Supabase. OAuth consent is separate from the shared Terms, Privacy, and preference consent, and neither grants product membership.

From the account page, authenticated users can request a password-reset link directly for their account email. The link opens the existing password-recovery flow; after a successful reset, all sessions are signed out and the user signs in again.

## Consent gate

Authenticated users must record the current consent choices before entering the account. The policy tabs and placeholder copy are configured in `src/consent/policies.ts`; replace every draft placeholder with approved content and increment that policy's version whenever its content or requirements change. Marketing and analytics start off and can be changed later from the account page. If adding a required policy category, update the database constraint in a migration as well.

Apply the migration in `supabase/migrations/20261130172000_create_user_consent_events.sql` to the Supabase project before using the account gate. Consent events are append-only and protected by row-level security so a user can read or record only their own choices. The current placeholder policy text is not production-ready legal content.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
