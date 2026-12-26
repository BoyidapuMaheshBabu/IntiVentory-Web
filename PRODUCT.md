# Product

## Platform

web

## Stack

React 19 and TypeScript 5.7 with Vite 6; Supabase Auth, PostgREST, and PostgreSQL with a browser `@supabase/supabase-js` client. No custom backend server or Edge Functions are used.

## Users

An individual user signs in with an email-based account. Each account owns exactly one personal inventory. Each registered user has an independent inventory; shared household membership, invitations, roles, and multiple inventories per account are outside the Web MVP.

## Product Purpose

IntiVentory Web is a personal household-item inventory application. It helps an individual track physical household products, available stock, purchases, consumption, product history, and spending derived only from purchases of items in that inventory.

The problem, product scope, confirmed workflows, validation rules, and open decisions are maintained in the authoritative [Web PRD](docs/product/PRD.md).

## Positioning

A simple personal inventory for physical household items and replenishable essentials, with purchase-spending visibility. The fourth category, Others, is reserved for physical household items that do not fit the first three categories.

## Operating Context

IntiVentory Web is a separate online-first application from the native IntiVentory Android application. Android provides a reference for existing inventory behavior; account sharing, data migration, and Android–Web synchronization are not assumed.

## V1 Product Capabilities and Constraints

The initial V1 release is intentionally focused on the core personal-inventory workflow.

- Each email-authenticated account owns one private inventory.
- V1 has four fixed categories: Food & Kitchen, Home Care & Cleaning, Personal Care & Cosmetics, and Others. Each category uses an application-provided SVG icon.
- Product creation uses **Add product details**. Users provide a product name, category, and one supported measurement dimension/unit.
- V1 measurement dimensions are Mass (g/kg), Liquid (ml/L), and generic Units (whole-number counts). Do not add item-specific count labels.
- A product is created separately from stock. Creating a product does not add stock or a purchase.
- Add/Purchase increases current stock and creates a separate record containing quantity, amount, and a backend-generated timestamp. ₹0 is valid for a free item.
- Consume reduces stock and creates a separate activity record. Reject any operation that would make stock negative.
- Product details show product identity, category, measurement, current stock, purchase spending, and a combined chronological Purchase/Add and Consume history.
- Products can be archived/restored without losing identity, stock, or history. Permanent deletion is allowed only when there are no transactions.
- Home shows one current-calendar-month spending total derived only from Purchase/Add records.
- Product names follow the owner-confirmed 40-grapheme Unicode limit and category-scoped case-insensitive uniqueness behavior. The database uses a normalized `name_key` with a category-scoped unique index that includes archived products; multilingual edge-case and backend length-enforcement verification remain pending.
- Enforce user ownership and stock integrity at the backend/database boundary, not only in the frontend.

### Explicit V1 exclusions

Do not implement these as part of the first release:

- Curated product suggestion catalogue.
- Barcode scanning or external product lookup.
- Low-stock thresholds, alert controls, or device/browser notifications.
- Transaction editing, transaction deletion, or backdated transaction entry.
- Dedicated Spending pages, custom date ranges, multiple charts, category distributions, or product rankings.

These are candidates in [the future-version decisions register](docs/product/future-decisions/README.md), not V1 requirements.

### Engineering boundary

Supabase/PostgreSQL is the implemented backend through version-controlled migrations: `profiles`, `products`, and `activities`; owner-scoped RLS policies; a profile-creation trigger; and security-invoker RPCs for product creation, stock operations, lifecycle actions, and Home monthly spending. Atomic stock updates, base-unit quantities, paise amounts, immutable activity records, and archive/delete protections are implemented and **Verification pending**. Avoid new services, packages, abstraction layers, or paid dependencies unless there is a concrete need and owner approval.

## Brand Commitments

- Product name: IntiVentory.
- Telugu name: ఇంటి వెంటరీ.
- Telugu tagline: మన ఇంటి సరుకులు, మన ఇంటి లెక్కలు.
- Reuse the approved Android app icon and logo assets in the documentation assets folder.
- Preserve the existing Deep Teal, Soft Sage, Warm Mist, Clean White, Forest Charcoal, and Muted Sage-Gray palette.
- The login page visual personality is calm and uncluttered, with a split layout on larger screens.

## Evidence and Status

- The [Web PRD](docs/product/PRD.md) records the product owner's stated requirements and product decisions.
- The native Android application is an existing product-behavior reference; its implementation must not be confused with Web implementation.
- The Web repository contains the implemented V1 application, database migrations, RPCs, and authored Vitest test files. **Implemented does not mean verified:** the [V1 Verification & Validation Lifecycle](docs/quality/verification/README.md) is planned (Phases 00–07), has not been executed, and no verification results or passing evidence have been established in this cycle.
- Production hosting and deployment remain **Pending**.
- The approved app icon and full logo SVGs are stored in the documentation assets folder.
- No web product usage data, customer testimonials, or verified performance claims have been supplied.

## Product Principles

- Keep everyday inventory tasks clear and low-friction.
- Make stock and purchase records traceable.
- Distinguish each purchase event from the product's aggregated current stock.
- Treat the product owner's PRD as authoritative; keep proposals and unanswered questions clearly marked.
- Preserve the IntiVentory identity across the separate applications without assuming shared accounts or synchronized data.
- Keep private credentials out of browser code and source control.
- Prefer local development and free tooling; do not incur paid usage without explicit approval.
