# IntiVentory Web — V1 Decision Status

**Updated:** 2026-12-26  
**Purpose:** State whether any product-owner decisions block V1 planning and verification work.  
**Authority:** [PRD.md](PRD.md) is the single source of truth for V1 product behavior.

## Current decision status

The product owner has chosen to establish a focused V1 before considering advanced capabilities.

**No unresolved product-owner decisions currently block V1 verification planning.**

The V1 scope is recorded in [PRD.md](PRD.md). This file is retained at its existing path for link compatibility; it is no longer a large list of V1 blockers.

## What belongs in V1

V1 focuses on:

- One private inventory per authenticated account.
- Four fixed household-product categories.
- Direct product creation through Add product details.
- Product name and supported measurement.
- Current stock display.
- Separate Purchase/Add and Consume records.
- Stock-integrity protection.
- Product details with combined activity history.
- Archive and restore, with safe permanent-deletion eligibility.
- A simple current-calendar-month purchase-spending total on Home.

## Deferred product decisions

Do not make the following features part of V1 planning or implementation:

- Curated product suggestions.
- Barcode scanning and external product-data lookup.
- Low-stock threshold configuration and notification behavior.
- User-facing transaction edit/delete and backdated-entry rules.
- Advanced Spending dashboards, date-range controls, charts, and rankings.
- Additional product search/catalogue capabilities.

These items and the previously recorded questions are preserved in [Future-version decisions](future-decisions/README.md). The target version labels are provisional and do not promise delivery.

## Technical design topics

These topics have implemented technical choices in the current migrations and application code, but they remain **Verification pending**. They are not reasons to reopen product scope or ask the owner to design the database:

- Quantity storage, supported-unit conversion, precision, and display rounding.
- Exact INR representation and safe totals.
- Server-generated transaction timestamps and consistent month-boundary calculations.
- Atomic Add/Consume operations that cannot lose records or create negative stock.
- User-owned data isolation through Supabase Auth and database RLS.
- Consistent product-name normalization and category-scoped uniqueness, including archived products.

The [V1 Verification & Validation Lifecycle](../quality/verification/README.md) plans the evidence needed to verify these choices against the PRD. If verification reveals a gap that would change visible behavior, data ownership, or a confirmed requirement, stop and ask the owner before changing it.

## Maintenance

1. Keep approved V1 behavior in [PRD.md](PRD.md).
2. Keep optional and advanced candidates in [future-decisions/](future-decisions/README.md).
3. Do not duplicate full requirements across supporting documents.
4. Promote a deferred item only after explicit owner approval, updating the PRD at the same time.
