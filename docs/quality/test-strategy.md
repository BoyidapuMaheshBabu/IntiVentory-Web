# V1 Test Strategy

**Status:** Planning guidance. No automated test suite is currently configured.  
**Scope:** Verify the first V1 inventory loop only. Do not create V1 tests for deferred features.

## Tooling

Vitest and Playwright are possible candidates for unit/component and browser end-to-end tests. Their adoption and configuration should be proposed during the test-setup phase; no test framework is currently verified as configured.

## V1 test priorities

### 1. Authentication and account isolation

- Sign-up, email sign-in, password recovery/update, session persistence, and sign-out.
- Verify that each account can access only its own products and activity records.
- Verify that one account cannot read or modify another account's inventory data.
- Verify inventory-specific Row Level Security policies once the tables exist.

### 2. Product and category behavior

- Only the four fixed categories are available.
- Product creation requires a valid name, category, and supported measurement dimension/unit.
- There is no Product Type field.
- Product names respect the 40 user-perceived-character limit and the approved Unicode/case-insensitive, category-scoped uniqueness behavior.
- Archived products continue reserving their names.
- New inventory starts empty; V1 does not seed sample products or depend on a suggestion catalogue.

### 3. Measurement and stock behavior

- Mass supports g/kg; Liquid supports ml/L; Count uses whole-number generic Units.
- Verify equivalent-unit additions and consumption produce the correct combined stock.
- Reject invalid, missing, negative, or dimensionally incompatible quantities.
- Verify stock cannot become negative, including under concurrent Add/Consume attempts.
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
- Purchase/Add and Consume records appear together in chronological order.
- Archive removes a product from the active list without losing identity, stock, or history.
- Restore reactivates the same product with its stock and history intact.
- Permanent deletion is rejected when any Purchase/Add or Consume history exists.
- Home spending includes Purchase/Add amounts for the current calendar month only.
- A ₹0 purchase changes stock but contributes zero spending.
- Verify month-boundary behavior using the timezone and timestamp approach selected during technical design.

### 7. Basic experience states

- Show clear loading, empty, validation, success, and recoverable error states for the V1 workflows.
- A failed network/database operation must not leave the UI displaying an unconfirmed stock change.
- Ensure the core product workflows remain usable without camera access or external product APIs.

## Explicitly outside V1 test scope

Do not implement or write acceptance tests for these features as part of the first release:

- Curated product suggestions.
- Barcode scanning or external product-data lookup.
- Low-stock threshold configuration or browser/device notifications.
- Transaction editing, transaction deletion, or backdated transaction entry.
- Dedicated Spending analytics, custom date ranges, charts, or product rankings.

These items are tracked in [Future-version decisions](../product/future-decisions/README.md). Promote them into the PRD and this strategy only after owner approval.

## Test setup conventions

Decide test file naming, colocation, CI integration, merge-blocking checks, and coverage expectations during the relevant implementation phase. Do not claim tests have passed unless they have actually been run.
