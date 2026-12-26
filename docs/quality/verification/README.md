# IntiVentory V1 — Verification & Validation Lifecycle

**Document type:** Planning document — not a completed verification report  
**Lifecycle status:** Planned; not started  
**Repository baseline:** `main` at `ee3f160` (PR #39 merged), reviewed 2026-12-26  
**Scope:** IntiVentory Web V1  
**Authority:** [Web PRD](../../product/PRD.md) for product behavior; [Working Approach](../../development/working-approach.md) for approvals and merge gates

> **Planning-only statement.** V1 implementation is available in the repository, and this verification and validation (V&V) lifecycle is being planned. **No tests have been executed as part of this verification cycle, and no verification results or passing evidence have been established.** The presence of code, migrations, policies, or test files does not make any requirement **Verified**. The purpose of this lifecycle is to build documented confidence that IntiVentory V1 is correct, reliable, secure, and suitable for real-world household use.

## 1. Purpose and Validation Goals

Verification answers whether the implemented system satisfies the approved V1 requirements and technical contracts. Validation answers whether the product works for its intended household user in realistic conditions: desktop and narrow mobile screens, normal and failing networks, multiple accounts, real Supabase settings, reloads, and persistent data.

This lifecycle establishes:

- A traceable link from PRD requirements and technical contracts to executed checks.
- An honest separation between **Implemented** work and **Verified** outcomes.
- Repeatable evidence for correctness, data isolation, stock integrity, money calculations, authentication, resilience, accessibility, and release readiness.
- A controlled path for recording defects and residual risks without silently changing product scope.

### In scope

- React 19 + TypeScript + Vite frontend, routes, components, validation, display helpers, loading/empty/error states, and responsive/accessibility behavior.
- Supabase Auth integration, session handling, password recovery, and browser environment configuration.
- PostgreSQL schema, constraints, indexes, trigger, RLS policies, and RPC functions delivered through the six checked-in migrations.
- Supabase PostgREST table access used by the frontend and the security boundary exposed by the publishable key.
- Build, static quality, integration, end-to-end/system validation, regression, and release-readiness checks.
- The existing Vitest test files, treated as authored assets to inspect and assess rather than as evidence of passing results.

### Out of scope

- Product behavior changes, new features, or implementation fixes discovered during verification. Defects are recorded and handled only through a separately approved task.
- Curated product suggestions, barcode scanning, external product lookup, low-stock alerts/notifications, transaction edit/delete/backdating, and advanced Spending analytics. These remain deferred in [Future-version decisions](../../product/future-decisions/README.md).
- Shared households, invitations, roles, multiple inventories per account, cross-platform account sharing, Android–Web synchronization, or general finance/bill features.
- Production hosting selection or paid-service procurement unless the owner separately approves them.

## 2. Status Vocabulary and Evidence Rules

Use these terms consistently across verification records and documentation:

| Status | Meaning |
|---|---|
| **Implemented** | Code or SQL exists in the repository. This does not mean it was executed successfully. |
| **Verification pending** | A check or lifecycle phase has not been completed, so the requirement is not verified. |
| **Verified** | The planned checks were actually executed on the stated baseline/environment, their evidence was recorded and reviewed, and the completion criteria were met. |
| **Pending** | Planned work not yet completed, such as hosting selection or a future verification phase. |

Test-result statuses (`Not Started`, `In Progress`, `Pass`, `Fail`, `Blocked`, `Not Applicable`) are defined in Section 6 and are distinct from implementation status.

### Evidence rules

1. Do not record **Pass** without an actual result and a reference to the evidence that produced it.
2. Record the exact commit, branch/worktree state, date and time (UTC), operator, Node/npm versions, browser versions where relevant, and the Supabase target (local stack or approved hosted project) without secrets.
3. Include the commands or manual steps executed and the observed output summary. Retain logs, screenshots, network records, and database query results in an approved evidence location.
4. State explicitly what was **not** run, skipped, blocked, or waived.
5. Never include credentials, access tokens, service-role keys, or personal production data in evidence.
6. Treat authored tests as coverage candidates until they are run and reviewed. Record separately whether a test file was authored, executed, and passed/failed.
7. Security or RLS behavior is not called secure because policies or tests exist; it becomes verified only for the tested configuration and scenarios after execution and review.
8. Integration tests in this repository create users and data in the configured Supabase environment. Use only an owner-approved local or dedicated test project, and follow the approved cleanup/retention approach. Do not point test runs at real-user data.

### Roles and gates

Per the [Working Approach](../../development/working-approach.md), verification execution and evidence collection are implementation-partner responsibilities under owner direction. The product owner reviews evidence, decides on defect disposition or waivers, approves release readiness, and remains the only person who merges pull requests. This document records no fixes and grants no approval to change product behavior.

## 3. Baseline Snapshot at Planning Time

The following implementation is present in the repository and is **Implemented — Verification pending**:

| Area | Repository evidence |
|---|---|
| Frontend application | React 19, TypeScript 5.7, Vite 6, React Router; `npm run build` (TypeScript check + Vite build) configured |
| Authentication UI and session | Sign-in, sign-up, password reset request, recovery/update-password view, password-strength meter, local preview mode, `AuthContext`, sign-out in `AppShell` |
| Application routes | `/` Home, `/category/:categoryId` Category, `/product/:productId` Product detail, wildcard redirects to Home; `App.tsx` gates `AppShell` on the session |
| Home | `home_month_spending` RPC display in INR, four fixed category cards, loading/error/zero-total states |
| Category view | Active/Archived toggle, product list with formatted stock, empty/error/loading states, Add product dialog |
| Add product | Name validation up to 40 graphemes, fixed dimension selection, `create_product` RPC, duplicate-name handling |
| Product detail | Product identity/category/dimension, current stock, total purchase spending, combined history with All/Purchases/Consumes filters, Purchase/Consume dialogs, Archive/Restore/Delete lifecycle controls and confirmations |
| Database migrations | `profiles`, `products`, `activities` tables; constraints/indexes; RLS; `handle_new_user` trigger hardening; lifecycle and spending RPCs |
| Backend API surface | Supabase Auth, PostgREST table reads, and security-invoker RPCs; no custom backend server or Edge Functions exist in the repository |
| Test assets | 10 authored Vitest files (2 pure unit, 4 jsdom component, 4 live-Supabase integration); see Section 5 |

The current frontend uses:

- Direct PostgREST reads for products/activities in Category and ProductDetail.
- RPC calls: `create_product`, `add_purchase`, `consume`, `archive_product`, `restore_product`, `delete_product_if_empty`, `home_month_spending`.
- Supabase Auth methods: sign-in, sign-up, password reset, password update, sign-out, initial session read, auth-state listener.

### Baseline observations to investigate (not confirmed defects)

These observations come from repository inspection and must be verified or dispositioned during the relevant phases:

1. **Product-name length:** the 40-grapheme limit is enforced in `AddProductForm.tsx`; no equivalent length/grapheme constraint was found in the migrations or `create_product` RPC.
2. **Unicode name comparison:** the SQL implementation trims/collapses whitespace and stores `lower(normalize(name, NFC))` in `name_key` with a non-partial unique index. Multilingual case-folding, decomposed characters, multi-code-point graphemes, frontend/backend equivalence, and archived-name behavior across edge cases are not yet verified.
3. **Direct table writes versus RPC invariants:** RLS permits authenticated owners to insert/update/delete their own `products` rows and insert `activities` rows directly through PostgREST. Whether that allows bypassing RPC stock/ledger invariants or inserting unbacked activity/spending records requires security and backend verification.
4. **RPC execute grants for `anon`:** `create_product`, `add_purchase`, `consume`, and the lifecycle RPCs revoke execute from `PUBLIC` only, while the hardened trigger migration notes that Supabase grants default execute to `anon`/`authenticated`. `home_month_spending` explicitly revokes `anon`. Verify actual role privileges and `anon` behavior in the target environment; do not assume `PUBLIC` revocation alone removed `anon` execute.
5. **Password policy mismatch in local configuration:** `supabase/config.jsonc` sets local `minimum_password_length` to `6`, while the authentication UI requires at least 8 characters for sign-up and password update. Hosted project settings are unknown.
6. **Sign-up confirmation behavior:** the UI reports success as "Account created. You're signed in.", while local configuration disables email confirmation. If a target Supabase environment enables confirmation, the message/session assumption must be verified.
7. **Home zero-total note:** the "Your inventory starts empty" note appears whenever monthly spending is `0`, including when products exist or only ₹0/free purchases exist. Review this behavior against intended UX.
8. **Activity loading scale:** ProductDetail requests activities for a product in one unpaginated query ordered newest first and computes total purchase spending client-side. Supabase/PostgREST row limits and large-history behavior need verification.
9. **Access gating:** `ProtectedRoute.tsx` exists but is not referenced; session gating is implemented by conditional rendering in `App.tsx`. Confirm route/guard behavior and whether the unused component should remain.
10. **Auth recovery and redirects:** local `site_url` and `additional_redirect_urls` allow only `http://localhost:5173`; hosted origins, recovery email delivery, and redirect behavior remain pending verification.
11. **Test environment side effects:** the four live integration test files require `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, create auth users and data, and have no cleanup. No CI workflow, lint script, coverage configuration, or browser E2E tooling is configured; `tsconfig.json` does not include `tests/` in the production build typecheck.

## 4. Lifecycle Phases

All phases start as **Not Started**. Phase 00 is the approval/entry gate; Phases 01–07 execute in order unless the owner approves a documented sequencing change.

| Phase | Name | Primary focus | Proposed test prefix | Status |
|---|---|---|---|---|
| 00 | Verification Planning & Baseline | Baseline, scope, traceability, environment and evidence readiness | Baseline artifacts | Not Started |
| 01 | Build & Static Quality Verification | Clean install, typecheck/build, static/config/security checks | Build/static evidence; `REG` when repeated as regression | Not Started |
| 02 | Frontend Functional Verification | UI workflows, validation, states, accessibility, display formatting | `FE` | Not Started |
| 03 | Backend & Database Verification | Schema, constraints, RLS, RPCs, atomicity, money/time calculations | `DB` | Not Started |
| 04 | Authentication & Security Verification | Auth flows, session, config, secrets, RLS/authorization boundary | `SEC` | Not Started |
| 05 | Integration Verification | Frontend ↔ Supabase contracts and cross-boundary behavior | `INT` | Not Started |
| 06 | End-to-End & System Validation | Real-browser journeys, real-world usability, resilience, responsiveness | `E2E` | Not Started |
| 07 | Regression & Release Readiness | Regression, consolidated evidence, traceability, release gate | `REG` | Not Started |

### Phase 00 — Verification Planning & Baseline

#### Purpose
Freeze an accurate baseline of requirements, implementation, environments, test assets, and risks before executing verification.

#### Scope
Review this plan with the owner; confirm the repository baseline commit; map PRD requirements and contracts to proposed test areas; identify test data/environment and tooling needs; confirm roles, defect workflow, evidence storage, and approval gates. No application fixes.

#### Areas to investigate
- Baseline commit, branch/status cleanliness, and protected local configuration files.
- Traceability from PRD Sections 3–10 and technical contracts to proposed test IDs across Phases 01–07.
- Approved Supabase test environment (local stack or dedicated hosted test project), migration parity, and cleanup/retention rules for test users/data.
- Availability of required tooling: Node/npm, Vitest/jsdom, browsers/devices for Phase 06; whether new tooling needs owner approval.
- Existing test-suite quality, determinism, isolation, and any tests that depend on live mutable state.
- Defect severity definitions, waiver authority, and evidence storage.

#### Expected deliverables
- Owner-reviewed V&V plan and scope confirmation.
- Requirement-to-test traceability matrix with assigned test IDs.
- Environment and test-data plan (no secrets), migration baseline list, and cleanup approach.
- Test catalog and record template ready for execution.
- Risk/unknown register derived from baseline observations.

#### Evidence to collect
- Baseline commit hash and repository tree verification.
- Approved plan/scope record and any owner decisions.
- Redacted environment readiness check (Node/npm versions, Supabase target type/version, migrations applied, browser availability).
- Test-asset inventory and static review notes.

#### Completion criteria
- Owner approves entering Phase 01 and, if needed, test tooling/environment choices.
- Traceability, test data handling, cleanup, and defect workflows are agreed.
- Baseline evidence and record templates are available.
- No blocking unknown prevents Phase 01 or later phases from starting.

### Phase 01 — Build & Static Quality Verification

#### Purpose
Confirm the repository builds reproducibly from a clean dependency install and passes available static/configuration checks, with no obvious secret or packaging defects.

#### Scope
Clean install from `package-lock.json`; `npm run build` (TypeScript check and Vite production build); review of TypeScript/Vite/Vitest/Supabase configuration; static review for unused/broken code paths, configuration drift, bundle exposure of environment variables, and repository hygiene. Also record checks that do not exist (for example linting, CI).

#### Areas to investigate
- Dependency installation integrity and engine requirement (`node >= 20`).
- Strict TypeScript result, unused locals/parameters, and exclusion of `tests/` from `tsconfig.json`.
- Production build output, asset paths, SPA fallback requirements for hosting, and preview behavior.
- Whether only the publishable Supabase key is injected via `VITE_*` and no secret/service-role key appears in the bundle or repo.
- Presence/absence of lint, formatting, CI workflows, coverage config, and automated dependency/security checks.
- Static review of `supabase/config.jsonc` (read-only), migration ordering, and `.gitignore` coverage for local env files.
- `ProtectedRoute` usage and any dead or unreferenced modules found statically.

#### Expected deliverables
- Build/static verification record with exact commands, results, warnings, and artifact summary.
- Configuration findings list, including missing quality gates and mismatches such as local password length versus UI requirement.
- Secret/bundle exposure check result.
- Defect entries for confirmed build/static issues.

#### Evidence to collect
- Clean install log and lockfile integrity result.
- `npm run build` output, exit code, TypeScript/build warnings, and produced asset summary.
- Node/npm versions and commit SHA.
- Config excerpts (redacted) and static scan results for secret patterns.

#### Completion criteria
- Clean install and production build are executed and recorded as Pass/Fail/Blocked.
- Any build/static defects are logged with severity, and failures have owner-visible disposition.
- Missing automated gates (lint/CI/coverage) are documented as Pending or accepted gaps.
- Build/static record is reviewed; no unrecorded warnings remain.

### Phase 02 — Frontend Functional Verification

#### Purpose
Verify that every implemented V1 screen, control, validation rule, display format, and UI state behaves as specified against controlled data, staying within the implemented frontend scope.

#### Scope
Auth UI presentation and loading/preview states (behavior against real Auth is covered in Phase 04); Home; Category active/archived views; Add product dialog; Product detail identity/stock/spending/history/filters; Purchase and Consume dialogs; Archive/Restore/Delete controls and confirmation dialogs; navigation, loading, empty, error, retry, success notices; formatting helpers; keyboard/focus/ARIA/accessibility behavior; responsive layout at desktop and narrow mobile widths.

#### Areas to investigate
- Route rendering for `/`, `/category/:categoryId` (valid/invalid slug), `/product/:productId` (valid/missing), wildcard redirect.
- Home: monthly total loading/success/zero/error-retry, IST month label, category order/icons/links, signed-in identity and sign-out.
- Category: active/archived filtering and toggle, list ordering, formatted stock, archived badge, empty states, Add button visibility, error retry.
- Add product: read-only category, required name/dimension, 40-grapheme validation (including emoji/combining characters and fallback behavior), duplicate error mapping, generic RPC failure, busy state, cancel/Escape/backdrop behavior, post-create notice/refresh.
- Product detail: product identity/category/dimension labels, formatting, total purchase spending from purchase records only (including ₹0), empty history, newest-first order, filters and filter-specific empty messages, error/retry/not-found paths.
- Purchase/Consume forms: dimension-allowed unit choices, positive quantity, base-unit integrality (g/kg, ml/L, units), amount pattern and ₹0, paise conversion, busy/double-submit prevention, error messages, insufficient-stock alert, cancel behavior, unchanged state on failure.
- Lifecycle: Archive/Restore/Delete visibility by archive/history state, delete disabled with explanation when history exists, confirmation dialogs (focus, Escape, backdrop, busy), post-action navigation/refresh, action error handling.
- Accessibility: semantic roles/labels, status/alert announcements, focus placement, skip link, keyboard-only operation, contrast/visual review where applicable.
- Display formatting: `formatStock`, `formatINR`, `formatDateTime` in Asia/Kolkata, date/time and currency edge values.

#### Expected deliverables
- Executed `FE-###` test records covering planned cases and all UI states.
- Screenshot set for desktop and mobile views/states (including dialog, empty, archived, error, and history states), referenced in evidence.
- Gap list for any missing component/unit tests and any UX issues needing owner review.
- Defect records with reproduction steps and severity.

#### Evidence to collect
- Test commands/results for frontend component/unit tests plus manual browser steps where used.
- Screenshots at agreed viewports (for example 320px mobile and desktop).
- Browser console/network observations, DOM/accessibility inspection notes, and commit SHA.
- Before/after state notes for error and cancellation cases.

#### Completion criteria
- All planned `FE-###` cases are executed and marked Pass/Fail/Blocked/Not Applicable with evidence.
- Every PRD UI-facing behavior and baseline observation assigned to this phase is dispositioned.
- No open critical/high UI defects without owner-approved disposition; remaining gaps are documented.
- Screenshots and functional verification record are reviewed by the owner.

### Phase 03 — Backend & Database Verification

#### Purpose
Verify the database schema, constraints, trigger, RLS policies, grants, RPC contracts, stock arithmetic, immutability rules, lifecycle rules, and spending boundaries against an approved Supabase/PostgreSQL environment using repository migrations.

#### Scope
Fresh migration application from the checked-in files; schema/constraint/index verification; `handle_new_user`; profile/product/activity RLS; RPC grants and `SECURITY INVOKER` behavior; `create_product`, `add_purchase`, `consume`, `archive_product`, `restore_product`, `delete_product_if_empty`, `home_month_spending`; base-unit conversions; concurrent operations; exact paise/bigint arithmetic; IST month boundaries; archived-product spending; direct PostgREST probes against table policies.

#### Areas to investigate
- Migration reproducibility/order on a clean database and whether all grants, policies, indexes, and triggers match the checked-in SQL.
- Table constraints: fixed categories, dimensions, units, unit/dimension pairing, nonnegative balance, positive quantity, purchase/consume amount rules, FKs, cascades/restrict behavior.
- Product name normalization: whitespace trim/collapse, NFC normalization, lower-casing/case-folding edge cases, category-scoped uniqueness including archived products, concurrent duplicate creation, 40-grapheme enforcement gap/multilingual edge cases.
- RLS owner isolation on `profiles`, `products`, `activities` for select/insert/update/delete, and behavior with anonymous/unauthenticated callers.
- Direct PostgREST writes versus RPC invariants: arbitrary product balance/name updates, direct product inserts/deletes, direct activity inserts (including backdated timestamps, arbitrary amounts, or cross-product references), and resulting spending/history/delete behavior.
- Activity immutability: no update/delete policy paths; whether any alternate path mutates or removes ledger rows.
- `add_purchase`/`consume`: unit validation, fractional base rejection, positive checks, zero amount, insufficient stock, exact-balance consume, atomic rollback on failure, `new_balance`, timestamps, and concurrent add/add, consume/consume, add/consume, delete/add.
- Lifecycle RPCs: owner scoping, idempotence, history preservation, name reservation while archived, empty-only delete lock/serialization, behavior for missing/other-user products.
- `home_month_spending`: zero default, purchase-only sums, archived products, previous/next month/future exclusion, exact `month_start`/`month_end` boundaries, Asia/Kolkata no-DST behavior, user isolation, safe integer/bigint limits.
- Profile trigger: new auth user profile creation, `display_name` metadata handling, trigger execute privileges, and failure behavior.
- Error codes/messages relied on by the frontend (`already exists`, `insufficient stock`, `activity history`, `product not found`).

#### Expected deliverables
- Executed `DB-###` test records with SQL/API setup, actual results, and evidence references.
- Migration apply report and environment/version record.
- RLS/authorization probe matrix, concurrency results, and calculation verification notes.
- Defect entries for any integrity, isolation, or contract failures; documented gaps where backend enforcement is missing.

#### Evidence to collect
- Migration output and schema/policy/grant/index inspection results.
- API/RPC request-response summaries, SQL query result sets, affected-row notes, and timestamps.
- Concurrency test logs and failure-rollback observations.
- Target Supabase/PostgreSQL version, extension availability if relevant, commit SHA, and test data identifiers (no secrets).

#### Completion criteria
- Migrations apply cleanly in the approved environment and all planned `DB-###` cases are executed/statused.
- Stock, money, lifecycle, timestamp, and ownership invariants are demonstrated or logged as defects/unknowns.
- Direct-access and concurrency risks identified in baseline observations are verified or explicitly dispositioned.
- Backend verification record and defect list are reviewed; no open critical data-integrity defect without owner decision.

### Phase 04 — Authentication & Security Verification

#### Purpose
Verify authentication flows, session handling, account isolation, authorization boundaries, configuration safety, and secret handling for the approved test environment.

#### Scope
Sign-up, sign-in, sign-out, password reset request, recovery link handling, password update, session loading/refresh/expiry behavior, preview mode, error sanitization/throttling, email confirmation settings, redirect allow-list, password policy alignment, token/session storage behavior, browser bundle secret checks, RLS/RPC authorization probes, and cross-account access attempts. Include direct PostgREST calls using the browser publishable key, not just UI paths.

#### Areas to investigate
- Sign-up with/without immediate session and email confirmations enabled/disabled; accuracy of success messaging; duplicate account handling; weak-password handling.
- Sign-in error sanitization, throttling/rate-limit messages, retry UI, disabled/loading states, password visibility.
- Password reset request and recovery redirect URL handling (`redirectTo`, `type=recovery` hash/query, `PASSWORD_RECOVERY` event, URL cleanup), update-password validation, forced sign-out after update.
- Session initialization, persistence across reload, auth-state changes, sign-out, expired/revoked session behavior, and access gating between auth screens and `AppShell`.
- Local `supabase/config.jsonc` vs target hosted Auth settings: site URL, additional redirects, JWT expiry/refresh rotation, signup enablement, email provider/confirmations, minimum password length (`6` locally vs UI minimum `8`), rate limits, SMTP/email delivery, secure password change.
- Browser environment variable handling; absence of service-role/secret keys in repo, bundles, logs, and documentation; publishable key abuse surface.
- RLS isolation for every table and operation; role/privilege checks for `anon`, `authenticated`, and `public`; RPC execute grants; `SECURITY DEFINER` trigger hardening and search path.
- Direct-table bypass probes: owner updating product balance/name/archive directly, inserting products/activities directly, cross-user product/activity references, ledger tampering, and resulting integrity/spending effects.
- Client-side XSS handling of user-entered product names and display fields; auth error message wording for account enumeration; CSP/security headers deferred to hosting verification if hosting is later selected.
- Test-account/data cleanup and handling of credentials in test evidence.

#### Expected deliverables
- Executed `SEC-###` test records with pass/fail/blocked statuses and evidence.
- Authentication configuration matrix for local and approved target environment, with mismatches and unknowns.
- Authorization/RLS probe results, including direct PostgREST attempts and anonymous access checks.
- Security findings, residual risks, and any items requiring owner decision or hosting configuration.

#### Evidence to collect
- Auth flow logs/screenshots, redirect URLs observed (redacted of tokens), network request summaries, and captured email behavior where available.
- Redacted Supabase Auth configuration and migration/role/grant state.
- Cross-account query/write attempt results, secret scan output, bundle inspection results, and commit/environment details.

#### Completion criteria
- All planned `SEC-###` authentication and authorization checks are executed or explicitly blocked with reason.
- Target-environment auth settings and password/confirmation behavior are confirmed or logged as gaps.
- Unauthorized read/write attempts and direct-access bypass risks are verified or recorded as defects/residual risks with owner disposition.
- No secrets are exposed in repository or browser bundle; security conclusions clearly state the tested environment/scope.
- Security verification record is reviewed by the owner; security is not labeled verified beyond this scope.

### Phase 05 — Integration Verification

#### Purpose
Verify that the React frontend and Supabase backend work together through the real contracts: Auth session, PostgREST reads, RPC arguments/returns/errors, RLS, and persisted database state.

#### Scope
Execute the four live-Supabase integration test files against an approved test environment; run contract checks for every frontend data/auth call; verify UI/backend state synchronization after mutations; test multi-account isolation across app and API; test failure/error propagation and retry/refresh behavior; verify spending/stock/history updates after purchase, consume, archive, restore, and delete.

#### Areas to investigate
- Exact RPC parameter names/types and response shapes for all seven RPCs; nullability and number/bigint handling in the client.
- Product creation normalization/duplicate errors surfaced in Add form; refresh after create.
- Purchase/consume from ProductDetail: balance/history/spending refresh, entered unit preservation, error/insufficient-stock mapping, reload after failure.
- Home monthly spending retrieval and display after purchases, including ₹0, archived products, other users excluded, month boundary handling.
- Lifecycle calls: archive navigation/removal from active list, restore refresh, delete eligibility/error mapping, direct history-linked rejection, React state after failure.
- Cross-account UI and API isolation: account B cannot read or mutate account A's products/activities via app queries or RPCs.
- PostgREST query behavior: ordering, filters (`category`, `is_archived`, `product_id`), `.single()` error behavior, default row limits/pagination effects.
- Offline/slow/interrupted network paths and Supabase error propagation; no unconfirmed stock changes shown as success.
- Preview/unconfigured client behavior versus configured client; auth session changes triggering shell/auth switch.
- Integration test hygiene: required env vars, generated users/data, repeatability, order dependence, cleanup.
- Cleanup of test users/records or documented retention if cleanup is not yet approved.

#### Expected deliverables
- Executed `INT-###` records and results for authored integration tests plus supplementary contract checks.
- Frontend-to-backend contract matrix showing each call, actual parameters/response, and result.
- Test data inventory/cleanup record and environment baseline.
- Integration defects and any mismatch between docs/contracts and implementation.

#### Evidence to collect
- Live test command logs with environment target and commit SHA.
- Request/response summaries (tokens redacted), database state snapshots/counts before and after, UI refresh observations.
- Cross-account isolation results and error-path logs.
- Cleanup output or retained test-data identifiers.

#### Completion criteria
- All four existing live integration files and planned `INT-###` checks are executed against the approved environment, or failures/blockers are recorded.
- Every frontend data call is covered by an executed contract check.
- State synchronization, error propagation, and cross-account isolation are demonstrated or logged as defects.
- Test data handling/cleanup follows the approved Phase 00 plan.
- Integration record is reviewed; no open critical integration defect without owner disposition.

### Phase 06 — End-to-End & System Validation

#### Purpose
Validate complete real-user journeys in a browser against the real Supabase backend, confirming the product is usable, accessible, responsive, persistent, and resilient in realistic conditions.

#### Scope
Scripted browser validation across primary desktop and narrow mobile viewports; full journeys from account creation/sign-in through inventory usage and Home spending; password recovery; reload/deep-link/back-forward behavior; keyboard and screen-reader semantics; slow/offline/error conditions; multi-account separation; empty/first-use and returning-user scenarios. If automated browser tooling is desired and not already approved/configured, propose it for owner approval rather than adding it during execution without permission.

#### Areas to investigate
- Journey 1: new user signs up/signs in → Home empty state → opens category → adds product → records Purchase (including ₹0 and mixed units) → consumes → sees stock/history/spending updates → Home monthly total reflects purchase.
- Journey 2: product detail history filters, purchase/consume validation and insufficient-stock recovery, error/retry behavior.
- Journey 3: Archive product → disappears from Active, appears in Archived with badge → spending/history preserved → Restore → active again; Delete only when history is empty; disabled delete explanation with history.
- Journey 4: password reset request and recovery/update flow (as supported by test email setup), sign-out/sign-in, session persistence across refresh.
- Journey 5: two accounts using separate inventories, verifying no cross-account data visible in UI/network responses.
- Navigation: direct URL load/reload on SPA routes, unknown route redirect, unknown category/product states, browser back/forward, modal Escape/backdrop/cancel/focus behavior.
- Responsive layout at mobile 320px and representative desktop/tablet widths; touch targets, horizontal overflow, long product names/history, dialogs.
- Accessibility: keyboard-only journey, focus order/return, dialog semantics, labels/errors/status announcements, visible focus, contrast review.
- Network resilience: slow requests, offline/failed queries/mutations, retry recovery, no false success state, double-submit protection.
- Real-world data: longer product names/Unicode names, multiple products/activities, larger totals, timezone/date display around month boundary, archived and zero-spending cases.
- Browser console errors and unexpected network failures throughout journeys.

#### Expected deliverables
- Executed `E2E-###` records for each journey and state, with actual results and evidence links.
- Screenshot/recording evidence for desktop and mobile; browser/device matrix.
- Usability/accessibility/responsiveness findings and any owner design decisions required.
- System validation report mapping executed journeys to PRD requirements and documenting residual usability risks/defects.
- Recommendation on browser E2E automation tooling, if any, for owner decision.

#### Evidence to collect
- Step-by-step execution notes with timestamps and browser/viewport versions.
- Screenshots or recordings of key states and outcomes; console/network logs.
- Backend state verification for created products/activities/spending; reload/persistence observations.
- Accessibility inspection notes (keyboard path, focus, semantics, announcements) and responsive overflow checks.
- Commit SHA, environment, test accounts/data (non-sensitive identifiers), and cleanup record.

#### Completion criteria
- All core V1 user journeys and planned `E2E-###` checks are executed against the approved backend and marked with final statuses.
- Every PRD workflow has executed end-to-end evidence or a documented blocked/not-applicable reason.
- Critical/high defects have owner-approved disposition; no unverified claim of real-world readiness remains.
- Responsive, accessibility, and resilience findings are documented and reviewed.
- Owner validates that observed behavior matches the approved product expectations.

### Phase 07 — Regression & Release Readiness

#### Purpose
Consolidate V&V results, re-run affected/regression checks after any defect fixes, confirm documentation and configuration are truthful, and determine whether V1 is ready for release consideration.

#### Scope
Regression of fixed defects and impacted areas; repeat build/static, unit/component, live integration, security-critical probes, and core end-to-end journeys on the final candidate commit; verify migration reproducibility from clean state; verify test-data cleanup; review traceability and status terminology; confirm deferred features remain absent; review hosting/deployment/operations readiness without selecting a host unless separately approved; collect owner release decision.

#### Areas to investigate
- Final candidate commit cleanliness, build from clean checkout/install, and all configured checks actually re-executed.
- Regression coverage around every closed defect and any shared code paths changed after earlier verification.
- Full requirement traceability matrix: every V1 requirement has executed evidence or explicit owner-approved waiver/limitation.
- Security/RLS regression after any migration/function change; direct-access probes remain valid.
- Deployment prerequisites if hosting is later proposed: environment variable injection, HTTPS, SPA fallback, auth redirect allow-list, migration application procedure, rollback/backup plan, and monitoring/error visibility.
- Documentation accuracy: statuses use the approved vocabulary; no stale “not implemented” or unverified “Verified/secure” claims; verification report matches evidence.
- Residual risks, known limitations, open defects, deferred items, and owner decisions recorded.
- Test environment cleanup and evidence retention completed.

#### Expected deliverables
- Executed `REG-###` regression records and final test status roll-up.
- Final V&V execution report (separate from this planning document) with per-requirement status and evidence indexes.
- Defect closure/waiver log and residual risk/limitations register.
- Release-readiness checklist covering build, migrations, auth configuration, security disposition, documentation, and hosting prerequisites (hosting selection remains Pending unless approved).
- Owner release-readiness decision record.

#### Evidence to collect
- Final commit SHA, clean build/install logs, complete test runs and browser regression evidence.
- Traceability matrix with links to executed records/evidence.
- Defect records with retest results and owner-approved waivers if any.
- Migration verification on clean environment, cleanup confirmation, and final configuration comparison (redacted).

#### Completion criteria
- All Phases 00–06 are complete or have owner-approved documented exceptions.
- All planned regression tests are executed on the final candidate with final statuses; no critical/high defect remains open without owner disposition.
- Requirement traceability is complete and documentation/statuses are truthful.
- Clean build and migration reproducibility are evidenced; test data/environment cleanup is complete.
- Owner explicitly accepts the V&V report and decides release readiness. Only then may affected requirements be labeled **Verified**; the implementation partner does not merge or release on its own.

## 5. Existing Test Assets (Authored, Not Executed in This Cycle)

These files exist in `tests/` and were inspected as part of baseline planning. **Authored does not mean executed or passing.** No results from these files or from earlier repository work are counted as evidence for this lifecycle.

| File | Level/environment | Authored coverage focus |
|---|---|---|
| `tests/auth-flows.test.tsx` | jsdom component test with mocked Supabase/AuthContext | App auth recovery/session UI, reset email feedback, sign-out after password update, throttle-error sanitization, sign-up confirmation/error messaging |
| `tests/category-view.test.tsx` | jsdom component test with mocked Supabase | Category loading/empty/list/error/unknown slug/navigation, Add product form category/RPC/duplicate/40-grapheme/cancel behavior, Archived toggle/badge/empty/no-add behavior |
| `tests/home-screen.test.tsx` | jsdom component test with mocked Supabase/AuthContext | Home spending loading/total/zero/error-retry states, fixed category order/navigation, header sign-out |
| `tests/product-detail.test.tsx` | jsdom component test with mocked Supabase | Loading/not-found/identity/stock/spending/history order/filter, Purchase/Consume form validation/RPC arguments/success/errors/insufficient stock, Archive/Restore/Delete UI and confirmation/error/navigation behavior |
| `tests/format-quantity.test.ts` | Node unit test | `formatStock` for mass/liquid/count including 1000 thresholds and zero |
| `tests/password-strength.test.ts` | Node unit test | `getPasswordStrength` null/score label and meter width mapping |
| `tests/create-product.test.ts` | Live Supabase integration test (creates users) | `create_product` creation, case-insensitive duplicate rejection in category, same name in different category, cross-user product select denied |
| `tests/stock-operations.test.ts` | Live Supabase integration test (creates users) | `add_purchase`/`consume` happy paths, zero/negative/invalid unit/fractional/positive checks, conversion, insufficient stock/exact balance, cross-user denial, parallel consumes, activity update/delete denied, balance/activity reconciliation |
| `tests/product-lifecycle.test.ts` | Live Supabase integration test (creates users) | Archive/restore preserve balance/history, idempotence, archived name reservation, cross-user denial; empty-only delete, history/archived/cross-user denial, parallel delete/add serialization |
| `tests/home-month-spending.test.ts` | Live Supabase integration test (creates users) | `home_month_spending` fresh zero/window, single/multiple/zero-amount purchases, consume exclusion, previous-month and future exclusion, month boundaries, Asia/Kolkata vs UTC, user isolation, archived-product inclusion, safe integer/window checks |

### Known coverage needs to add during execution planning

The existing suite is useful but not a complete V1 verification program. Additional coverage to plan and execute includes:

- Pure tests for `formatINR` and `formatDateTime`.
- Real `AuthContext` session/sign-out tests and configured/unconfigured routing behavior; recovery link/email integration; hosted/local Auth settings differences.
- Unicode name edge cases, backend length enforcement, and direct PostgREST write/RLS bypass probes.
- Explicit concurrency and rollback assertions beyond the authored cases; numeric/bigint boundaries; timezone/month/year boundaries.
- Responsive, accessibility, browser E2E, offline/slow-network, and real-user journey validation (no Playwright/browser E2E tooling is configured).
- CI execution, clean-environment reproducibility, coverage reporting, and test-data cleanup strategy.

## 6. Test Identification and Record Format

### Proposed test ID conventions

Test IDs are proposed identifiers, assigned once per execution catalog and never reused. Use the prefix for the owning phase; Phase 01 build/static checks are recorded as build/static evidence and, when repeated in Phase 07, receive `REG-###` IDs.

| Prefix | Phase/domain | Example |
|---|---|---|
| `FE-001` | Phase 02 — Frontend functional | `FE-001` Home spending loading state |
| `DB-001` | Phase 03 — Backend/database | `DB-001` Migration fresh-apply check |
| `SEC-001` | Phase 04 — Authentication/security | `SEC-001` Unauthenticated product read denied |
| `INT-001` | Phase 05 — Integration | `INT-001` Purchase RPC updates detail and spending |
| `E2E-001` | Phase 06 — End-to-end/system validation | `E2E-001` New-user purchase-to-spending journey |
| `REG-001` | Phase 07 — Regression/release readiness | `REG-001` Post-fix stock regression check |

### Required test record fields

Each executed test case must record:

| Field | Content |
|---|---|
| Test ID | Proposed identifier (for example `DB-001`) |
| Phase | Phase number/name |
| Requirement/feature | PRD section/workflow or technical contract exercised |
| Preconditions | Environment, account/data setup, migration/commit state, configuration |
| Test steps | Exact actions/commands/queries performed |
| Expected result | Requirement-based expected outcome |
| Actual result | Observed outcome, including exact error/response summary |
| Status | One of the statuses below |
| Evidence reference | Link/path to log, screenshot, query output, or record (no secrets) |
| Defect reference | Issue/defect ID when applicable, else `None` |

### Test statuses

| Status | Meaning |
|---|---|
| **Not Started** | Planned but not yet executed. |
| **In Progress** | Execution or evidence collection underway. |
| **Pass** | Actual result matched expected result and evidence is recorded. |
| **Fail** | Actual result differed from expected result; defect reference recorded when applicable. |
| **Blocked** | Cannot execute or complete because of a documented dependency/environment/approval blocker; reason recorded. |
| **Not Applicable** | Out of scope or not applicable to the current baseline; rationale recorded and reviewed. |

## 7. Initial Traceability Outline

Final test IDs are assigned in Phase 00. This outline ensures each V1 area is covered by planned verification.

| V1 area / PRD reference | Primary phases | Proposed prefixes |
|---|---|---|
| Email authentication, sessions, password recovery, account isolation (PRD §3) | 04, 05, 06 | `SEC`, `INT`, `E2E` |
| Fixed categories and SVG icons (PRD §4) | 02, 03, 06 | `FE`, `DB`, `E2E` |
| Add product details, dimensions/units, name rules, uniqueness (PRD §5) | 02, 03, 04, 05, 06 | `FE`, `DB`, `SEC`, `INT`, `E2E` |
| Category lists, current stock, archive/restore/delete eligibility (PRD §6) | 02, 03, 05, 06 | `FE`, `DB`, `INT`, `E2E` |
| Purchase/Add and Consume, stock integrity, insufficient-stock guard (PRD §7) | 02, 03, 04, 05, 06 | `FE`, `DB`, `SEC`, `INT`, `E2E` |
| Product details and combined activity history (PRD §8) | 02, 03, 05, 06 | `FE`, `DB`, `INT`, `E2E` |
| Home current-calendar-month purchase spending and IST boundaries (PRD §9) | 02, 03, 05, 06 | `FE`, `DB`, `INT`, `E2E` |
| Build, configuration, security hygiene, regression, docs, release readiness | 01, 07 | Build/static evidence, `REG` |
| Deferred features remain absent | 01, 07 | Static/scope review (`REG` when repeated) |

## 8. Evidence Storage and Maintenance

- Verification results from future execution belong in an explicit execution report/record under owner-approved paths; this planning file must not be rewritten as if it contained results.
- Raw logs/screenshots must be stored without secrets or personal production data. Reference them from test records.
- If a test run creates users or data in a shared test project, mark the environment and cleanup outcome; agree cleanup/retention in Phase 00 before running.
- Update statuses only after the corresponding evidence exists. When a defect fix or configuration change alters behavior, re-run the affected tests and any impacted regression cases.
- This document remains a plan until the owner approves execution. Creating or modifying documentation does not start the lifecycle and does not change the product, schema, configuration, or tests.
