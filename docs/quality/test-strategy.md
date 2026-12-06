# Test Strategy

**Status:** Planning guidance. No automated test suite is currently configured.

## Tooling

Vitest and Playwright are possible candidates for unit/component and browser end-to-end tests. Their adoption and configuration remain to be decided in the relevant implementation phase.

## Test priorities

### 1. Authentication and account isolation

- Sign-up, email-based sign-in, password recovery/update, session persistence, and sign-out.
- Verify that each authenticated account can access only its own inventory and records.
- Verify that one account cannot read or modify another account's products, purchases, or consumption records.
- Verify inventory-specific Row Level Security policies once those tables exist.

### 2. Product and category behavior

- The four Web categories are Food & Kitchen, Home Care & Cleaning, Personal Care & Cosmetics, and Others.
- Product creation stores a product name and one approved measurement dimension: Mass, Liquid, or generic Units; there is no separate Product Type field.
- A product remains a single inventory item when it has multiple purchase records.

### 3. Add / purchase behavior

- Quantity and amount are required.
- Amount ₹0 is valid for a free item.
- Reject missing required values and negative quantity or amount.
- Keep each Add operation as a distinct record with its own date/time, quantity, and amount.
- Verify purchase totals and current stock remain consistent after repeated additions.

### 4. Consume and stock integrity

- Consumption reduces the current available quantity.
- Reject consumption greater than the available stock and verify the stock balance remains unchanged.
- Verify the balance after a sequence of purchases and consumption.
- Test concurrent operations and atomicity when the database design is defined.
- Verify new Purchase/Add and Consume records default to today.
- Verify today and each of the previous six calendar dates are accepted, while a future date and the eighth-oldest calendar date are rejected.
- Edit eligible Purchase/Add records within the seven-calendar-date window and verify quantity, compatible unit, amount, and transaction date are reflected in stock and spending.
- Edit eligible Consume records within the seven-calendar-date window and verify quantity, compatible unit, and usage date are reflected in stock.
- Verify records whose existing transaction date is outside the window are read-only, and changing their date cannot make them editable again.
- Verify a replacement date outside the allowed window or in the future is rejected.
- Reject an edit atomically when it would make derived stock negative; verify the original transaction and stock remain unchanged.
- Verify edits preserve the original transaction ID and immutable creation timestamp.

### 5. Product details and history

- Product details display product identity, category, measurement dimension, current stock, and total purchase spending.
- Product details show Purchase/Add and Consume records together in one chronological activity history.
- Each purchase remains independently visible, including its date/time, quantity, and amount; each Consume entry shows its date/time and quantity.
- Verify transaction deletion succeeds within 30 minutes of original creation and is rejected at or after 30 minutes, independently of the seven-calendar-date window.
- Verify the backend rejects out-of-window date creation, out-of-window edits, and future dates even when frontend controls are bypassed.
- Verify date-window boundary behaviour at midnight using the selected product timezone once that rule is finalized.
- Verify editing a transaction does not reset or extend its original deletion window.
- Verify backend deletion enforcement even when a request bypasses frontend controls.

### 6. Spending calculations

- The Home summary uses the current calendar month from its first day through the current date.
- Include amounts from purchase/Add records in the correct date period.
- A ₹0 purchase changes stock but adds no monetary spending.
- Verify date boundaries, timestamp/timezone behavior, rounding, and empty states after those rules are confirmed.

## Conventions to decide during test setup

- Test file naming: `*.test.ts` or `*.test.tsx`.
- Colocation versus a dedicated test directory.
- CI integration and merge-blocking checks.
- Coverage expectations.

Do not write tests for unapproved product behavior as though it were a requirement. Use the [Web PRD](../product/PRD.md) as the source of truth, and extend this strategy when the owner confirms additional rules.
