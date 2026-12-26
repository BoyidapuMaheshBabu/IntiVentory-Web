# Authentication setup and secret handling

## Local configuration

1. Copy `.env.example` to `.env.local`.
2. Add the Supabase project URL and browser-safe publishable key.
3. Keep `.env.local` out of Git. The repository `.gitignore` excludes local environment files.
4. In Supabase Auth URL configuration, allow the local development origin (normally `http://localhost:5173`) and the intended production origin when deployment is approved. The checked-in local `supabase/config.jsonc` currently sets `site_url` and `additional_redirect_urls` to `http://localhost:5173` only; production origins are **Pending** hosting selection.

## Browser key rules

- The Supabase publishable key is intended for use in a browser.
- Never put a Supabase secret key or legacy service_role key in a VITE_ variable or frontend bundle.
- A publishable key does not grant unrestricted database access. Exposed tables must have appropriate Row Level Security (RLS) policies before real user data is stored.
- Never include credentials, access tokens, or service-role keys in verification logs or screenshots.

## Current implementation boundary

The authentication UI (`src/App.tsx`) and session context (`src/context/AuthContext.tsx`) implement:

- Email/password sign-in through Supabase Auth.
- Email/password registration with confirm-password validation and password-strength guidance.
- Password-reset request email, recovery URL/event handling (`type=recovery`, `PASSWORD_RECOVERY`), and password update followed by sign-out.
- Loading/disabled states, password visibility toggle, retryable network/throttle feedback, and sanitized error messages.
- Session loading, auth-state subscription, current user exposure, and sign-out.
- Session-based application gating: `App.tsx` renders the authenticated `AppShell` when a session exists (except during update-password); `ProtectedRoute.tsx` exists but is not referenced by the current routing.
- Local preview mode when Supabase configuration is missing, clearly reporting that real accounts are unavailable.

Database-side authentication-related controls are implemented in migrations:

- `public.profiles`, `public.products`, and `public.activities` have RLS enabled with owner-scoped policies.
- `handle_new_user()` creates a profile on `auth.users` insert; the hardened migration uses `security definer` with an empty `search_path` and revokes execute from `public`, `anon`, and `authenticated`.
- Domain RPCs are `security invoker`, validate `auth.uid()` ownership, grant execute to `authenticated`, and revoke the default `PUBLIC` grant (`home_month_spending` also explicitly revokes `anon`). Actual role/privilege behavior against Supabase defaults is **Verification pending**.

**Implementation status is not verification status.** These controls are implemented and **Verification pending**. Do not treat the presence of policies or tests as proof that authentication or RLS is secure.

## Verification pending

The [V1 Verification & Validation Lifecycle](../quality/verification/README.md) Phase 04 and related integration/E2E phases must establish executed evidence for:

- Real sign-up, sign-in, sign-out, session persistence/refresh/expiry, and recovery-email delivery/redirect behavior on the approved test environment.
- Hosted/target Supabase Auth settings versus local `supabase/config.jsonc`: `site_url`, redirect allow-list, email confirmations, SMTP, JWT expiry/refresh rotation, rate limits, signup enablement, and password requirements.
- Local configuration mismatch: `minimum_password_length` is `6`, while the frontend requires at least 8 characters for sign-up and password update.
- Confirmation behavior: local config has `enable_confirmations: false`; the UI's sign-up success message assumes an immediate session, which may not match an environment with confirmations enabled.
- Direct PostgREST access using the browser publishable key, including RLS write paths on `products` and `activities`, cross-account read/write denial, anonymous/unauthenticated denial, and RPC grant enforcement.
- Rate-limit/error-message behavior, account-enumeration wording, and absence of secrets in the built browser bundle.

No authentication or security tests were executed as part of the current documentation/verification-planning cycle, and no passing security evidence has been established.
