# API and Integration Notes

**Status:** Exploratory technical notes. No custom inventory API contract has been approved or implemented.

## Product requirements

The [Web PRD](../product/PRD.md) is the authoritative source for product workflows and behavior. This document records technical questions only; it must not create new product requirements.

The current frontend uses the Supabase JavaScript client for authentication. No inventory, purchase, consumption, or spending API is implemented.

## Future workflow areas

The product workflows that will require technical design include:

- Product creation and retrieval within the user's single personal inventory.
- Add operations that retain separate purchase records.
- Consume operations that reduce available stock and reject insufficient-stock requests.
- Product-level current-stock and purchase-history views.
- The Home current-month purchase-spending summary.

These are workflow areas, not approved endpoint paths, HTTP methods, database tables, or payload definitions.

## Open technical decisions

- Whether the frontend should use Supabase queries directly, database functions, server-side routes, or another boundary for each operation.
- Product, purchase, and consumption data schema.
- How current stock is calculated and protected against concurrent updates.
- Atomicity and validation for Add and Consume operations.
- User-owned data isolation and inventory-specific Row Level Security (RLS) policies.
- Input-validation approach and whether a schema library is needed.
- Error conventions and request/response shapes, if a custom API is required.

Do not design household, household-member, role, or shared-inventory resources. The PRD defines one personal inventory per authenticated account.

## Security constraints

- Never expose Supabase service-role credentials in browser code.
- Enforce authorization at the database/server boundary, not only in the frontend.
- Scope each user's inventory data to the authenticated owner.
- Validate untrusted input at the appropriate trust boundary.
- Test that one account cannot read or modify another account's inventory or purchase records.
