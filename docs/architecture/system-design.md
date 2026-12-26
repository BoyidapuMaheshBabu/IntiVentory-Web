# System Design

**Implementation baseline reviewed:** 2026-12-26 on `main` at `ee3f160` (PR #39 merged)  
**Status:** V1 architecture is implemented; verification is planned and not executed. See the [V1 Verification & Validation Lifecycle](../quality/verification/README.md).

This document describes the architecture that exists in the repository. It does not introduce new product requirements; the [Web PRD](../product/PRD.md) remains authoritative for behavior. Exact table, policy, and RPC contracts are recorded in [API and Integration Notes](../api/contracts.md).

## 1. System Context and Runtime Architecture

IntiVentory Web is an online-first browser single-page application backed by Supabase. There is no custom backend server, custom HTTP API layer, or Edge Functions directory in this repository.

```mermaid
flowchart LR
    User["Browser user"] --> React["React 19 + TypeScript + Vite SPA"]
    React --> AuthCtx["AuthContext"]
    React --> SupaJS["@supabase/supabase-js"]
    AuthCtx --> SupaJS
    SupaJS --> Auth["Supabase Auth"]
    SupaJS --> PostgREST["Supabase PostgREST"]
    SupaJS --> RPC["PostgreSQL RPC functions"]
    Auth --> PgAuth["auth.users"]
    PgAuth --> Trigger["handle_new_user trigger"]
    Trigger --> Profiles["public.profiles"]
    PostgREST --> PgTables["public.products · public.activities (RLS)"]
    RPC --> PgTables
```

- **Frontend stack:** React 19, TypeScript 5.7, Vite 6, React Router, CSS.
- **Browser client:** `src/lib/supabase.ts` reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; it creates a client only when both values are present and otherwise exposes `isSupabaseConfigured = false` for local preview mode.
- **Backend platform:** Supabase Auth for account/session operations, PostgREST for direct table reads/writes, and PostgreSQL for schema, constraints, RLS policies, triggers, and RPC functions.
- **Migrations:** six SQL files under `supabase/migrations/` define `profiles`, `products`, `activities`, lifecycle RPCs, trigger hardening, and the Home spending RPC. Local Supabase settings live in `supabase/config.jsonc`.
- **Hosting:** not yet selected; no deployment pipeline is configured.

## 2. Frontend Application Structure

- **Entry point:** `src/main.tsx` mounts React in `BrowserRouter` inside `AuthProvider`, rendering `App`.
- **Auth experience (`src/App.tsx`):** handles sign-in, sign-up, password-reset request, recovery/update-password view, password-strength guidance, password visibility, error sanitization/retry behavior, and local preview messaging. It reacts to recovery URLs (`type=recovery`) and Supabase `PASSWORD_RECOVERY` events.
- **Session gate:** `App.tsx` renders a loading state while `AuthContext` loads, renders `AppShell` when a session exists (except during update-password), and otherwise renders the authentication screens. `src/components/ProtectedRoute.tsx` exists but is not referenced by the current routing.
- **Session context (`src/context/AuthContext.tsx`):** calls `auth.getSession()`, subscribes to `auth.onAuthStateChange`, exposes `session`, `user`, `loading`, and `signOut`.
- **Authenticated shell (`src/components/AppShell.tsx`):** header with brand link, signed-in email, sign-out control; routes:
  - `/` → `Home`
  - `/category/:categoryId` → `Category`
  - `/product/:productId` → `ProductDetail`
  - `*` → redirect to `/`
- **Pages:**
  - `Home.tsx`: calls `home_month_spending`; shows the current Asia/Kolkata month label and INR total; renders the four fixed category cards from `src/lib/categories.ts`; displays loading, error/retry, and zero-total note states.
  - `Category.tsx`: queries `products` filtered by the route category and `is_archived` view state, ordered by `created_at` ascending; Active/Archived toggle; loading/empty/error states; archived badges; Add product dialog on the Active view.
  - `ProductDetail.tsx`: queries one `products` row by id (`.single()`) and its `activities` rows ordered newest first; displays identity, category, dimension, current stock, total purchase spending computed from purchase activities, combined history with All/Purchases/Consumes filters, Purchase/Consume actions, Archive/Restore/Delete controls, and confirmation dialogs. Not-found/loading/error-retry states are implemented.
- **Components:**
  - `AddProductForm.tsx`: modal form with read-only category, name input checked to 40 graphemes (using `Intl.Segmenter` when available), fixed Mass/Liquid/Count dimension selection, and `create_product` RPC call mapping duplicate-name errors.
  - `StockActionForm.tsx`: modal Purchase/Consume form with product context, supported units by dimension, positive quantity and base-unit integrality checks, purchase amount input (₹0 valid, up to 2 decimals converted to paise), exact RPC parameter mapping, busy/error states, and insufficient-stock alert.
  - `ConfirmDialog.tsx`: shared accessible modal confirmation used for Archive/Delete; focuses Cancel, locks body scroll, handles Escape/backdrop cancel while not busy.
  - `CategoryIcon.tsx`: SVG icons for the four fixed categories.
- **Formatting/helpers:**
  - `src/lib/format.ts`: INR formatting from integer paise; IST date/time display.
  - `src/lib/formatQuantity.ts`: stock display converting ≥1000 base units to kg/L.
  - `src/lib/passwordStrength.ts`: password score/label/meter width.
  - `src/lib/categories.ts`: canonical category slugs/names/icons.

## 3. Data Model

The database model is owner-scoped around `auth.users`.

### 3.1 `public.profiles`

- `id uuid` primary key references `auth.users` with `on delete cascade`, `display_name text`, `created_at`, `updated_at` timestamps.
- RLS enabled with select/update/insert policies requiring `auth.uid() = id`.
- `handle_new_user()` trigger on `auth.users` after insert creates a profile using `raw_user_meta_data->>'display_name'`. The hardened migration revokes execute from `public`, `anon`, and `authenticated` and sets `security definer` with an empty `search_path`.

### 3.2 `public.products`

- Identity and ownership: `id uuid`, `owner_id uuid` references `auth.users` with cascade.
- Fixed `category` in `food_kitchen`, `home_care_cleaning`, `personal_care_cosmetics`, `others`.
- Fixed `dimension` in `mass`, `liquid`, `count` and `unit` in `g`, `kg`, `ml`, `L`, `units`, with a pairing constraint per dimension.
- `name`, normalized `name_key`, `balance bigint` with `balance >= 0`, `is_archived boolean`, timestamps.
- Unique index on `(owner_id, category, name_key)`; it is not partial, so archived products continue reserving their names.
- RLS enabled with owner-scoped select, insert, update, and delete policies (`auth.uid() = owner_id`).

### 3.3 `public.activities`

- Immutable ledger rows: `id`, `owner_id`, `product_id` references `public.products` with `on delete restrict`, `kind` in `purchase`/`consume`, `quantity_base bigint > 0`, `unit_entered`, nullable `amount_paise`, server-default `created_at`.
- Check constraint: purchases require non-null `amount_paise >= 0`; consumes require `amount_paise is null`.
- Indexes: `(owner_id, product_id, created_at desc)` and `(owner_id, kind, created_at desc)`.
- RLS enabled with select and insert policies requiring `auth.uid() = owner_id`; no update/delete policies exist, so default RLS behavior denies those operations.

## 4. Backend Functions and Security Boundary

All frontend data mutations and the Home monthly-spending aggregate use PostgreSQL RPC functions with `SECURITY INVOKER`; product and activity reads use PostgREST table queries under RLS. The migrations grant execute to `authenticated` and revoke the default `PUBLIC` grant; the spending migration also explicitly revokes `anon`. Role/privilege behavior against actual Supabase defaults remains **Verification pending**.

- `create_product(p_name, p_category, p_dimension, p_unit)` validates fixed category/dimension/unit, trims/collapses whitespace, computes `lower(normalize(name, NFC))`, inserts the owner's product at balance 0, and raises a duplicate-name error on unique violation.
- `add_purchase(p_product_id, p_quantity, p_unit, p_amount_paise)` and `consume(p_product_id, p_quantity, p_unit)` validate dimension/unit, convert to integer base quantity (`g`/`ml`/`units` base; `kg`/`L` ×1000), reject invalid/non-positive/fractional-base quantities, atomically update only the owner's product balance, and insert a ledger activity with a server timestamp. `add_purchase` requires a nonnegative amount; `consume` refuses insufficient stock and records `amount_paise = null`.
- `archive_product(uuid)`, `restore_product(uuid)`, and `delete_product_if_empty(uuid)` are owner-scoped. Archive/restore toggle `is_archived` and preserve stock/history; delete locks the product row, rejects deletion when any activity exists, and deletes only an empty product.
- `home_month_spending()` sums purchase `amount_paise` for the caller within the current Asia/Kolkata calendar month (`month_start` inclusive to `month_end` exclusive and `<= now()`), includes archived products' purchase records, excludes consume records, and returns zero when no purchases exist.
- All domain RPCs use `security invoker` with explicit `auth.uid()` ownership checks and `search_path = public`.

**Verification boundary:** These controls are implemented, but not yet verified. In particular, RLS policies also permit owner-scoped direct PostgREST writes to `products` (insert/update/delete) and `activities` (insert); whether direct table access can bypass RPC stock/ledger invariants is an explicit Phase 03/04 verification topic. Do not describe the security boundary as verified secure until executed evidence exists.

## 5. Product Ownership Boundary and Scope Decisions

- One email-authenticated account owns one personal inventory; separate accounts have independent inventories.
- No household membership, invitations, member roles, shared inventory, or multiple inventories per account.
- Deferred V1 exclusions remain: barcode scanning, external product lookup, curated suggestions, low-stock thresholds/notifications, transaction edit/delete/backdating, and detailed Spending analytics. See [Future-version decisions](../product/future-decisions/README.md).
- No alternative backend framework, database, API platform, or paid service is introduced without a concrete need and owner approval. Earlier Next.js/Tailwind/shadcn proposals were not adopted.
- Hosting is not yet selected; assess free-tier limits and billing conditions before selection.

## 6. Implementation Topics Pending Verification

The following are observations for the V&V lifecycle, not approved product changes:

- Frontend enforces the 40-grapheme product-name limit; no equivalent backend length/grapheme constraint was found.
- Unicode normalization/case-folding correctness for multilingual edge cases and frontend/backend equivalence is unverified.
- Direct PostgREST table writes versus RPC-only invariants need security verification.
- Local Supabase Auth configuration requires verification against target Auth settings: local password minimum is 6 while the UI requires 8; local redirects allow only `http://localhost:5173`; local email confirmation is disabled while the sign-up success message assumes an active session.
- Product detail loads activities without pagination and calculates purchase spending client-side; large-history behavior needs verification.
- `ProtectedRoute.tsx` is unused; session gating is implemented in `App.tsx`.
- Test execution, CI, linting, coverage reporting, and browser E2E tooling are pending verification/decisions.
