# API and Integration Notes

**Status:** Implemented repository contracts — **Verification pending**. Authentication and V1 inventory/spending workflows are implemented through Supabase; verification is planned in the [V1 Verification & Validation Lifecycle](../quality/verification/README.md) and has not been executed. Barcode lookup and external product lookup remain deferred and unimplemented.

## Product requirements

The [Web PRD](../product/PRD.md) is the authoritative source for product behavior. This document records the implemented technical contracts and integration boundaries; it must not create new product requirements.

IntiVentory manages physical household inventory items only. Purchase spending is derived from inventory Purchase/Add records. Do not create a separate bills, utilities, recharge, rent, subscription, or service-expense integration.

## Integration architecture

- **No custom API server or Edge Functions:** the React SPA uses `@supabase/supabase-js` directly against Supabase Auth, PostgREST, and PostgreSQL RPC functions.
- **Authentication:** Supabase Auth methods used by the frontend are `signInWithPassword`, `signUp`, `resetPasswordForEmail`, `updateUser`, `signOut`, `getSession`, and `onAuthStateChange`.
- **Browser configuration:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; when either is missing, `src/lib/supabase.ts` exposes `null` and the UI remains in local preview mode.
- **Direct PostgREST reads used by the frontend:**
  - `products`: select filtered by `category` and `is_archived`, ordered by `created_at` ascending (Category screen).
  - `products`: select filtered by `id` with `.single()` (ProductDetail).
  - `activities`: select filtered by `product_id`, ordered by `created_at` descending (ProductDetail).
- **RPCs used by the frontend:** `create_product`, `add_purchase`, `consume`, `archive_product`, `restore_product`, `delete_product_if_empty`, and `home_month_spending`.

## Database contracts

All tables live in schema `public` and have RLS enabled. Exact SQL source: `supabase/migrations/`.

### `public.profiles`

| Column | Type / rule |
|---|---|
| `id` | `uuid` primary key, references `auth.users(id)` on delete cascade |
| `display_name` | `text`, nullable |
| `created_at`, `updated_at` | `timestamptz`, not null, defaults to UTC now |

- RLS policies: select, insert, update require `auth.uid() = id`.
- Trigger `on_auth_user_created` on `auth.users` after insert calls `public.handle_new_user()` (`security definer`, `search_path = ''`) to insert a profile row using `raw_user_meta_data->>'display_name'`.
- `handle_new_user()` execute is revoked from `public`, `anon`, and `authenticated`.

### `public.products`

| Column | Type / rule |
|---|---|
| `id` | `uuid` primary key, default `gen_random_uuid()` |
| `owner_id` | `uuid` not null, references `auth.users(id)` on delete cascade |
| `name` | `text` not null |
| `name_key` | `text` not null |
| `category` | `text` not null; one of `food_kitchen`, `home_care_cleaning`, `personal_care_cosmetics`, `others` |
| `dimension` | `text` not null; one of `mass`, `liquid`, `count` |
| `unit` | `text` not null; one of `g`, `kg`, `ml`, `L`, `units`; must match dimension (`mass` → `g`/`kg`; `liquid` → `ml`/`L`; `count` → `units`) |
| `balance` | `bigint` not null default `0`, check `balance >= 0` |
| `is_archived` | `boolean` not null default `false` |
| `created_at`, `updated_at` | `timestamptz` not null default `now()` |

- Unique index `products_owner_category_name_key_idx` on `(owner_id, category, name_key)`; because it is not partial, archived products still occupy their name.
- RLS policies: owner-scoped select, insert, update, and delete using/checking `auth.uid() = owner_id`.
- **Verification note:** direct owner-scoped PostgREST inserts/updates/deletes are permitted by these policies; whether this weakens RPC stock/name invariants is a Phase 03/04 verification topic.

### `public.activities`

| Column | Type / rule |
|---|---|
| `id` | `uuid` primary key, default `gen_random_uuid()` |
| `owner_id` | `uuid` not null, references `auth.users(id)` on delete cascade |
| `product_id` | `uuid` not null, references `public.products(id)` on delete restrict |
| `kind` | `text` not null; `purchase` or `consume` |
| `quantity_base` | `bigint` not null, check `quantity_base > 0` |
| `unit_entered` | `text` not null; `g`, `kg`, `ml`, `L`, or `units` |
| `amount_paise` | `bigint` nullable; check: purchase requires non-null `amount_paise >= 0`, consume requires `amount_paise is null` |
| `created_at` | `timestamptz` not null default `now()` |

- Indexes: `(owner_id, product_id, created_at desc)` and `(owner_id, kind, created_at desc)`.
- RLS policies: select and insert require `auth.uid() = owner_id`; no update or delete policies exist, so RLS denies those operations by default.
- **Verification note:** the insert policy permits direct owner-scoped inserts with client-supplied fields (including timestamps/amounts); bypass and ledger-integrity implications are a Phase 03/04 verification topic.

## RPC contracts

All domain RPCs below are `security invoker` with `search_path = public`, validate caller ownership through `auth.uid()`, grant execute to `authenticated`, and revoke the default `PUBLIC` grant; `home_month_spending` also explicitly revokes `anon`. **Verification pending:** check actual `anon`/`authenticated` execute privileges against Supabase defaults in Phase 04.

### `create_product`

```text
create_product(
  p_name text,
  p_category text,
  p_dimension text,
  p_unit text
) returns public.products
```

- Validates fixed category, dimension, unit, and unit/dimension pairing (check violation errors such as `invalid category: ...`, `invalid dimension: ...`, `invalid unit: ...`, `unit ... is invalid for dimension ...`).
- Normalizes name with `btrim(regexp_replace(p_name, '[[:space:]]+', ' ', 'g'))`; sets `name_key = lower(normalize(name, NFC))`.
- Inserts `owner_id = auth.uid()`, `balance = 0`, `is_archived = false`; returns the inserted product row.
- Unique violation raises `a product with this name already exists in this category`.
- **Verification note:** no 40-grapheme/name-length check exists in this function or table constraint; the frontend enforces the 40-grapheme rule. Unicode case-folding breadth remains unverified.

### `add_purchase`

```text
add_purchase(
  p_product_id uuid,
  p_quantity numeric,
  p_unit text,
  p_amount_paise bigint
) returns table (
  activity_id uuid,
  product_id uuid,
  kind text,
  quantity_base bigint,
  unit_entered text,
  amount_paise bigint,
  created_at timestamptz,
  new_balance bigint
)
```

- Requires an existing product owned by the caller; otherwise `product not found`.
- Validates unit (`invalid unit: ...`, `invalid unit for product dimension`).
- Converts to base units: `g`/`ml`/`units` ×1; `kg`/`L` ×1000; rejects non-integer base quantity (`quantity cannot be represented in base units`) and non-positive result (`quantity must be greater than zero`).
- Requires non-null `p_amount_paise` (`amount is required`) and `p_amount_paise >= 0` (`amount must be zero or positive`).
- Atomically adds `quantity_base` to the owner's product balance, inserts a `purchase` activity with server `now()`, and returns the activity fields plus `new_balance`.
- **Verification pending:** atomicity, error rollback, concurrency, and direct-write boundary behavior.

### `consume`

```text
consume(
  p_product_id uuid,
  p_quantity numeric,
  p_unit text
) returns table (
  activity_id uuid,
  product_id uuid,
  kind text,
  quantity_base bigint,
  unit_entered text,
  amount_paise bigint,
  created_at timestamptz,
  new_balance bigint
)
```

- Same product lookup, unit validation, base-unit conversion, integrality, and positivity checks as `add_purchase`.
- Updates the owner's product only when `balance >= quantity_base`; otherwise raises `insufficient stock`.
- Inserts a `consume` activity with `amount_paise = null` and server `now()`; returns activity fields plus `new_balance`.
- **Verification pending:** insufficient-stock/concurrency/rollback behavior.

### `archive_product` / `restore_product`

```text
archive_product(p_product_id uuid) returns public.products
restore_product(p_product_id uuid) returns public.products
```

- Owner-scoped update of `is_archived` (`true` for archive, `false` for restore) and `updated_at`; returns the product row.
- Raises `product not found` when no caller-owned row matches.
- Both operations are idempotent for an already archived/restored owned product (subject to verification).

### `delete_product_if_empty`

```text
delete_product_if_empty(p_product_id uuid) returns void
```

- Locks the caller-owned product row `FOR UPDATE`; raises `product not found` if absent/not owned.
- Raises `product has activity history and cannot be deleted` if any `activities` row exists for the product.
- Deletes the product when no history exists.

### `home_month_spending`

```text
home_month_spending() returns table (
  total_paise bigint,
  month_start timestamptz,
  month_end timestamptz
)
```

- Computes current-month boundaries in `Asia/Kolkata`: `month_start` inclusive, `month_end` exclusive, both `timestamptz`.
- Sums `amount_paise` (coalesced to `0::bigint`) for the caller's `kind = 'purchase'` activities where `created_at >= month_start and created_at < month_end and created_at <= now()`.
- Excludes consume records; does not join/filter products, so purchase records for archived products remain included.
- **Verification pending:** timezone boundary, archived purchase, user isolation, and integer range behavior.

## Frontend error mapping

- Add product: RPC error containing `already exists` → duplicate-name message; other RPC/network failures → generic add-product error; API contract relies on exact RPC parameter names `p_name`, `p_category`, `p_dimension`, `p_unit`.
- Consume: error containing `insufficient stock` → visible insufficient-stock alert without closing the form.
- Delete: error containing `activity history` → history-protection message.
- Auth: client-side error sanitization maps invalid credentials, unconfirmed email, existing account, weak password, network, and throttling/rate-limit messages to user-facing copy.
- Stock action calls send `p_product_id`, `p_quantity`, `p_unit`, and for purchases `p_amount_paise` (integer paise rounded from the entered amount).

## Deferred integration — barcode scanning and external product lookup

Barcode scanning and product-data lookup are explicitly outside the initial V1 scope. Do not install scanner packages, request camera permissions, call an external catalogue, add barcode fields, or create a lookup integration during V1.

The previous technical direction is preserved for possible later evaluation:

- Browser-side barcode decoding was considered using ZXing.
- External product-data lookup was considered through the Open Food Facts ecosystem's universal barcode lookup.
- Returned information would be treated as untrusted suggestions and reviewed by the user before saving.
- Custom product creation must remain independent of any scanner or external service.

These are not implementation instructions or commitments. Any future proposal must verify browser/device support, Indian household-product coverage, provider terms, attribution, rate limits, quotas, and current API behavior. Track the feature in [deferred candidate FC-006](../product/future-decisions/README.md#fc-006-barcode-scanning-and-external-product-lookup).

## Security constraints and verification boundary

- Never expose Supabase service-role credentials in browser code.
- Enforce authorization at the database/server boundary, not only in the frontend.
- Scope each user's inventory data to the authenticated owner; RLS and ownership checks are implemented and **Verification pending**.
- Validate untrusted input at the appropriate trust boundary; verify direct PostgREST and RPC paths for cross-account read/write and invariant bypass.
- Test that one account cannot read or modify another account's inventory or activity records.
- Do not design household, household-member, role, shared-inventory, or general-finance resources. The PRD defines one personal inventory per authenticated account.
- Verification evidence requirements, test IDs, and phases are defined in the [V1 Verification & Validation Lifecycle](../quality/verification/README.md).
