# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React and TypeScript with Vite; Supabase is the selected managed backend platform with PostgreSQL.

## Users

An individual user signs in with an email-based account. Each account owns exactly one personal inventory. Each registered user has an independent inventory; shared household membership, invitations, roles, and multiple inventories per account are outside the Web MVP.

## Product Purpose

IntiVentory Web is a personal household-item inventory application. It helps an individual track physical household products, available stock, purchases, consumption, product history, and spending derived only from purchases of items in that inventory.

The problem, product scope, confirmed workflows, validation rules, and open decisions are maintained in the authoritative [Web PRD](docs/product/PRD.md).

## Positioning

A simple personal inventory for physical household items and replenishable essentials, with purchase-spending visibility. The fourth category, Others, is reserved for physical household items that do not fit the first three categories.

## Operating Context

IntiVentory Web is a separate online-first application from the native IntiVentory Android application. Android provides a reference for existing inventory behavior; account sharing, data migration, and Android–Web synchronization are not assumed.

## Product Capabilities and Constraints

- The Web MVP defines four fixed categories: Food & Kitchen, Home Care & Cleaning, Personal Care & Cosmetics, and Others. Each category has a fixed, application-provided SVG icon; users cannot change category icons.
- Individual products have no assigned emoji or decorative symbol. Product identity is communicated by its name and stock information.
- The personal inventory starts empty. When adding a product, users may select a curated common-product suggestion or create a custom product; the catalogue never prepopulates the user's inventory.
- Product creation offers two paths: Scan barcode, or Add product details. Barcode scanning decodes locally and can request an external product-data lookup; all returned details require user review before saving.
- The product creation and edit forms show a Stock alert control. It is ON by default for a newly created product; when enabled, the form presents a per-product threshold quantity control (range/slider plus direct numeric entry) using the product's supported measurement unit (Mass: g/kg; Liquid: ml/L; Count: whole-number Units). The user can switch it OFF. On edit, show the product's saved enabled/disabled state and threshold. No universal threshold quantity is prefilled; the low-stock state begins when current stock is at or below the configured threshold. Threshold requirement/skip behavior and alert delivery remain open in the PRD.
- These four categories are fixed for V1; users cannot create, rename, or delete categories.
- The core inventory workflows are product creation, Add (purchase/stock addition), Consume, current-stock display, product details, and purchase history.
- **Engineering constraint:** Before implementing product-name uniqueness in Supabase/PostgreSQL, verify a consistent Unicode canonicalization and case-folding strategy across frontend, backend, and database. Do not assume JavaScript `toLowerCase()` or PostgreSQL `lower()` alone is sufficient. The database-level uniqueness rule must include archived products. See the implementation warning in the [Web PRD](docs/product/PRD.md).
- Product names must be unique within the same category of a personal inventory using Unicode-aware, case-insensitive comparison after trimming leading/trailing whitespace and collapsing repeated whitespace. Archived products continue reserving their names; archive/restore preserves stock and all Add/Purchase and Consume history.
- Product names support Unicode text from the first database version, independent of the app interface language. The maximum is 40 user-perceived characters (Unicode grapheme clusters); trim leading/trailing whitespace and normalize repeated whitespace. Apply equivalent validation in frontend and backend. App-interface translations are separate from saved product names.
- Add records require quantity and amount; ₹0 is valid for free items; missing required values and negative quantity/amount must be rejected.
- Consume must reject a quantity greater than available stock and show an insufficient-stock alert.
- New Purchase/Add and Consume records default to today; only today or the previous six calendar dates may be selected. Future dates are rejected.
- Purchase/Add and Consume records can be edited only while their existing transaction date is within that seven-calendar-date window. Older records are read-only; changing an old record's date cannot make it editable again.
- Edits preserve the immutable original creation timestamp and are rejected atomically if they would make stock negative.
- A transaction can be deleted only within 30 minutes of original creation. The backend must enforce this limit; editing never resets the deletion window. This deletion window is separate from the seven-day date/editing window.
- The timezone used to calculate the seven-calendar-date window must be decided and applied consistently by frontend and backend.
- Each purchase remains a distinct dated/time-stamped record; repeated purchases contribute to combined current stock and product purchase spending.
- The Home spending reference is current-calendar-month purchase spending from the first day through the current date. The exact Web adaptation remains open.
- Do not introduce a multi-member household model, household invitations/roles, multiple inventories per account, or a dedicated multi-business inventory mode.
- IntiVentory tracks physical household inventory items only. Bills, utilities, recharges, rent, subscriptions, service-only charges, and long-term household assets are outside the product scope; Others does not make them valid inventory products.
- Barcode lookup is a convenience, not a dependency. A user must still be able to create a product through Add product details when a barcode is unreadable, not found, or the lookup service is unavailable.
- Supabase is the selected backend platform. Inventory schema, stock-operation implementation, and inventory-specific RLS are not yet implemented.
- Keep the project within the ₹0 budget target; check quotas and billing conditions before relying on hosted services.

## Brand Commitments

- Product name: IntiVentory.
- Telugu name: ఇంటి వెంటరీ.
- Telugu tagline: మన ఇంటి సరుకులు, మన ఇంటి లెక్కలు.
- Reuse the approved Android app icon and logo assets in the documentation assets folder.
- Preserve the existing Deep Teal, Soft Sage, Warm Mist, Clean White, Forest Charcoal, and Muted Sage-Gray palette.
- The login page visual personality is calm and uncluttered, with a split layout on larger screens.

## Evidence and Status

- The [Web PRD](docs/product/PRD.md) records the product owner's stated requirements and open decisions.
- The native Android application is an existing product-behavior reference; its implementation must not be confused with Web implementation.
- The Web repository currently contains the authentication foundation. Inventory and spending workflows described in the PRD are not yet implemented.
- The approved app icon and full logo SVGs are stored in the documentation assets folder.
- No web product usage data, customer testimonials, or performance claims have been supplied.

## Product Principles

- Keep everyday inventory tasks clear and low-friction.
- Make stock and purchase records traceable.
- Distinguish each purchase event from the product's aggregated current stock.
- Treat the product owner's PRD as authoritative; keep proposals and unanswered questions clearly marked.
- Preserve the IntiVentory identity across the separate applications without assuming shared accounts or synchronized data.
- Keep private credentials out of browser code and source control.
- Prefer local development and free tooling; do not incur paid usage without explicit approval.
