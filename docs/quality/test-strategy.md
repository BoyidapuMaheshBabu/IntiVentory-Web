# V1 Test Strategy

**Status:** Existing Vitest suite is authored in the repository; execution results are not established in the current verification cycle.  
**Scope:** Verify the first V1 inventory loop only. Do not create V1 tests for deferred features.  
**Lifecycle:** Phase structure, evidence rules, test IDs, and record statuses are defined in the [V1 Verification & Validation Lifecycle](verification/README.md).

## Current state

- **Authored test assets:** 10 files under `tests/` using Vitest (`npm test` → `vitest run`): 2 pure unit files, 4 jsdom component files, and 4 live-Supabase integration files.
- **Authored is not executed or verified:** no tests were executed as part of the V&V planning cycle, no pass/fail results are recorded here, and earlier repository history is not current-cycle evidence.
- **Current tooling:** Vitest, jsdom, Testing Library (`@testing-library/react`, `@testing-library/jest-dom`), and `@supabase/supabase-js` for integration tests.
- **Not configured:** Playwright or any browser E2E framework, test coverage reporting, lint script, CI workflows, or automated test execution pipeline. Production `tsconfig.json` includes only `src` and `vite.config.ts`, so `npm run build` does not typecheck `tests/`.
- **Integration caution:** `tests/create-product.test.ts`, `tests/stock-operations.test.ts`, `tests/product-lifecycle.test.ts`, and `tests/home-month-spending.test.ts` require `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, sign up random auth users, and create products/activities in the configured Supabase environment. They leave data behind unless cleanup is added. Run them only against an owner-approved local or dedicated test environment—not a real-user or production project. Cleanup/retention rules are to be agreed in V&V Phase 00.

## Authored test inventory

| File | Environment / level | Authored focus | Executed in this cycle? |
|---|---|---|---|
| `tests/format-quantity.test.ts` | Node unit | `formatStock` for mass/liquid/count, 1000-unit threshold, zero values | No |
| `tests/password-strength.test.ts` | Node unit | `getPasswordStrength` null, labels, meter widths | No |
| `tests/auth-flows.test.tsx` | jsdom component, mocked Supabase/AuthContext | Password-reset confirmation email text, recovery email display/fallback, sign-out after password update, throttle-error sanitization, signup confirmation/error copy | No |
| `tests/category-view.test.tsx` | jsdom component, mocked Supabase | Category loading/empty/list/error/unknown-slug/navigation; Add product category/RPC parameters/duplicate/40-grapheme/cancel; Archived toggle/query/badge/empty/no-Add behavior | No |
| `tests/home-screen.test.tsx` | jsdom component, mocked Supabase/AuthContext | Home spending loading/total/₹0 empty note/error-retry, category order/navigation, header sign-out | No |
| `tests/product-detail.test.tsx` | jsdom component, mocked Supabase | Product detail loading/not-found/identity/stock/spending/history order/filters; Purchase/Consume validation/RPC arguments/success/errors/insufficient-stock; Archive/Restore/Delete state, confirmations, navigation, errors | No |
| `tests/create-product.test.ts` | Live Supabase integration | `create_product` success, case-insensitive duplicate within category, same name across categories, cross-user select denied by RLS | No |
| `tests/stock-operations.test.ts` | Live Supabase integration | `add_purchase`/`consume` happy paths, zero amount, negative/zero/fractional-base/wrong-unit validation, cross-user denial, insufficient/exact-balance consume, parallel consumes, activity update/delete denied, balance reconciliation | No |
| `tests/product-lifecycle.test.ts` | Live Supabase integration | Archive/restore preservation/idempotence/name reservation/cross-user denial; empty-only delete with history/archived/cross-user guards; parallel delete+add serialization | No |
| `tests/home-month-spending.test.ts` | Live Supabase integration | `home_month_spending` zero/window, single/multiple/₹0 purchases, consume exclusion, previous-month/future exclusion, month boundaries, Asia/Kolkata vs UTC, user isolation, archived-product inclusion, integer/window sanity | No |

All files above are **authored**; their test cases remain **Not Started** for V&V tracking until actually executed and evidenced.

## Additional coverage needed

The existing suite does not yet cover the full V1 V&V scope. Planned additions include:

- Pure unit tests for `formatINR` and `formatDateTime`.
- Real `AuthContext` behavior (initial session, auth-state changes, sign-out) and configured/unconfigured route gating; recovery redirect and email-confirmation settings on a real Supabase target; local password minimum of 6 vs UI minimum of 8.
- Unicode product-name edge cases (NFC/NFD, case folding, whitespace normalization, emoji/combining graphemes), backend 40-grapheme/length enforcement gap, and concurrent duplicate creation.
- Direct PostgREST/RLS probes beyond current tests: owner inserts/updates/deletes on `products`, direct `activities` inserts (arbitrary timestamps/amounts/product references), cross-user activity select/insert, anonymous/role checks, profile trigger/RLS.
- Concurrency and rollback coverage for add/add, add/consume, consume/consume; numeric/bigint and safe-integer boundaries; month/year boundaries; pagination/row-limit behavior for large activity histories.
- Accessibility, responsive layouts (including 320px), modal focus/Escape/backdrop behavior, error/empty state wording (including Home zero-total note while products exist), offline/network failure recovery, and XSS-safe rendering.
- Browser end-to-end journeys against a real Supabase test project (tooling/approval Pending), plus CI execution on clean checkout, coverage reporting, and test-data cleanup.

## Tooling status and proposed execution approach

| Tooling area | Current status | Next step |
|---|---|---|
| Unit/component/integration tests | Vitest configured; 10 files authored | Execute in V&V Phases 02, 03, 05 using approved environment; record results |
| Browser end-to-end | Not configured | Decide in Phase 00/06 whether to add Playwright or another tool; requires owner approval; otherwise execute scripted manual browser validation |
| CI | No workflow configured | Propose CI gates/triggers to owner in Phase 00 or 07; do not add unapproved workflows |
| Coverage | Not configured | Agree coverage expectations with owner in Phase 00 |
| Linting | No lint script/config | Record as static quality gap in Phase 01; propose separately if owner wants it |
| Test data cleanup | No cleanup implemented | Agree cleanup/retention/isolation approach in Phase 00 before live integration runs |

## V1 test priorities

### 1. Authentication and account isolation

- Sign-up, email sign-in, password recovery/update, session persistence, and sign-out.
- Verify that each account can access only its own products and activity records.
- Verify that one account cannot read or modify another account's inventory data through UI, RPCs, or direct PostgREST access.
- Verify inventory-specific Row Level Security policies, grants, and role behavior on the actual configured environment.

### 2. Product and category behavior

- Only the four fixed categories are available.
- Product creation requires a valid name, category, and supported measurement dimension/unit.
- There is no Product Type field.
- Product names respect the 40 user-perceived-character limit and the approved Unicode/case-insensitive, category-scoped uniqueness behavior in both frontend and backend.
- Archived products continue reserving their names.
- New inventory starts empty; V1 does not seed sample products or depend on a suggestion catalogue.

### 3. Measurement and stock behavior

- Mass supports g/kg; Liquid supports ml/L; Count uses whole-number generic Units.
- Verify equivalent-unit additions and consumption produce the correct combined stock.
- Reject invalid, missing, negative, or dimensionally incompatible quantities.
- Verify stock cannot become negative, including under concurrent Add/Consume attempts and direct table access.
- Verify failed operations leave both the stock balance and activity history unchanged.

### 4. Purchase/Add behavior

- Quantity and amount are required.
- Amount ₹0 is valid for a free item.
- Negative quantity and amount are rejected.
- Each Add operation creates a distinct Purchase/Add record with its own quantity, amount, and backend-generated timestamp.
- Repeated additions increase the existing stock instead of replacing it.

### 5. Consume behavior

- Consumption decreases the available stock.
- Consuming more than the available quantity is rejected and leaves stock unchanged.
- Every successful Consume operation creates a distinct activity record with its quantity and backend-generated timestamp.
- Verify atomicity and consistency when operations are concurrent.

### 6. Product details, lifecycle, and spending

- Product details show product identity, category, measurement, current stock, and total purchase spending.
- Purchase/Add and Consume records appear together in chronological order with filters.
- Archive removes a product from the active list without losing identity, stock, or history.
- Restore reactivates the same product with its stock and history intact.
- Permanent deletion is rejected when any Purchase/Add or Consume history exists and is allowed only when history is empty.
- Home spending includes Purchase/Add amounts for the current calendar month only, using Asia/Kolkata boundaries.
- A ₹0 purchase changes stock but contributes zero spending.
- Archived products' purchase records remain included in spending.

### 7. Basic experience states

- Show clear loading, empty, validation, success, and recoverable error states for the V1 workflows.
- A failed network/database operation must not leave the UI displaying an unconfirmed stock change.
- Ensure the core product workflows remain usable without camera access or external product APIs.
- Verify keyboard operation, focus management, accessible announcements, and narrow/mobile layouts.

## Explicitly outside V1 test scope

Do not implement or write acceptance tests for these features as part of the first release:

- Curated product suggestions.
- Barcode scanning or external product-data lookup.
- Low-stock threshold configuration or browser/device notifications.
- Transaction editing, transaction deletion, or backdated transaction entry.
- Dedicated Spending analytics, custom date ranges, charts, or product rankings.

These items are tracked in [Future-version decisions](../product/future-decisions/README.md). Promote them into the PRD and this strategy only after owner approval.

## Test conventions

- Place tests under `tests/` with names `*.test.ts(x)`; add `// @vitest-environment jsdom` at the top of component tests that need DOM APIs. The default Vitest environment is `node` with 20s test timeout and 30s hook timeout (`vitest.config.ts`).
- Use exact RPC parameter names/types and realistic flat response/relation shapes (integration RPCs return table results; mocked tests mirror this).
- Use unique random identifiers for integration test products/users; never rely on shared seeded data.
- For V&V execution records, use the test IDs (`FE-###`, `DB-###`, `SEC-###`, `INT-###`, `E2E-###`, `REG-###`), required fields, and statuses in the [V&V Lifecycle](verification/README.md). Do not claim tests have passed unless they have actually been run and evidence is recorded.
