# API and Integration Notes

**Status:** Exploratory technical notes. Authentication is integrated; inventory APIs and barcode lookup are not implemented.

## Product requirements

The [Web PRD](../product/PRD.md) is the authoritative source for product behavior. This document records technical direction and implementation boundaries; it must not create new product requirements.

IntiVentory manages physical household inventory items only. Purchase spending is derived from the inventory Purchase/Add records. Do not create a separate bills, utilities, recharge, rent, subscription, or service-expense integration.

## Current integration

The frontend currently uses the Supabase JavaScript client for authentication. No inventory, purchase, consumption, spending, barcode-scanning, or external product-lookup workflow is implemented.

## V1 inventory operations

The initial V1 implementation is limited to these workflows:

- Create a product from user-entered details.
- Retrieve and display the authenticated user's products.
- Add stock with a separate Purchase/Add activity record.
- Consume stock with an insufficient-stock guard.
- Display current stock and combined product activity.
- Archive and restore products while preserving their history.
- Calculate the Home current-calendar-month purchase-spending summary.

These are product workflows, not approved custom endpoint paths, HTTP methods, database tables, or payload definitions. Propose the simplest Supabase/PostgreSQL implementation for technical review before migrations or API contracts are created.

## Deferred integration — barcode scanning and external product lookup

Barcode scanning and product-data lookup are explicitly outside the initial V1 scope. Do not install scanner packages, request camera permissions, call an external catalogue, add barcode fields, or create a lookup integration during V1.

The previous technical direction is preserved for possible later evaluation:

- Browser-side barcode decoding was considered using ZXing.
- External product-data lookup was considered through the Open Food Facts ecosystem's universal barcode lookup.
- Returned information would be treated as untrusted suggestions and reviewed by the user before saving.
- Custom product creation must remain independent of any scanner or external service.

These are not implementation instructions or commitments. Any future proposal must verify browser/device support, Indian household-product coverage, provider terms, attribution, rate limits, quotas, and current API behavior. Track the feature in [Future-version decisions — V2](../product/future-decisions/v2.md).

## V1 technical design topics

- Product, purchase, and consumption data schema.
- Current-stock representation and safe supported-unit conversion.
- Exact quantity precision and display rounding.
- Exact INR representation and safe total calculations.
- Server-generated transaction timestamps and current-month reporting boundaries.
- Atomic Add/Consume operations that cannot lose records or create negative stock.
- User-owned data isolation and inventory-specific RLS policies.
- Category-scoped product-name uniqueness and verified Unicode comparison behavior.
- Input validation and consistent error handling.

These are V1 technical design tasks. The reviewer should explain a practical, minimal recommendation and identify what must be validated before migrations. They are not reasons to expand the product scope or ask the owner to design database internals.

Do not design household, household-member, role, shared-inventory, or general-finance resources. The PRD defines one personal inventory per authenticated account.

## Security constraints

- Never expose Supabase service-role credentials in browser code.
- Enforce authorization at the database/server boundary, not only in the frontend.
- Scope each user's inventory data to the authenticated owner.
- Validate untrusted input at the appropriate trust boundary.
- Test that one account cannot read or modify another account's inventory or purchase records.
