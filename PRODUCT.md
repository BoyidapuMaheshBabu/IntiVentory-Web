# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React and TypeScript with Vite; Supabase is the selected managed backend platform with PostgreSQL.

## Users

An individual user signs in with an email-based account. Each account owns exactly one personal inventory. Each registered user has an independent inventory; shared household membership, invitations, roles, and multiple inventories per account are outside the Web MVP.

## Product Purpose

IntiVentory Web is a personal inventory and spending-tracking application. It helps a user understand the stock they have, record separate purchases and consumption, inspect product-level stock and purchase history, and see current-month purchase spending.

The problem, product scope, confirmed workflows, validation rules, and open decisions are maintained in the authoritative [Web PRD](docs/product/PRD.md).

## Positioning

A simple way to manage household items and their purchase spending, with a flexible fourth category for items that do not fit the three predefined categories.

## Operating Context

IntiVentory Web is a separate online-first application from the native IntiVentory Android application. Android provides a reference for existing inventory behavior; account sharing, data migration, and Android–Web synchronization are not assumed.

## Product Capabilities and Constraints

- The Web MVP defines four categories: Food & Kitchen, Home Care & Cleaning, Personal Care & Cosmetics, and Others.
- Low-stock thresholds are set by the user per product, using that product's measurement dimension; no universal or household-size-derived threshold is applied. Use a text input with the product's supported measurement unit (Mass: g/kg; Liquid: ml/L; Count: whole-number Units).
- These four categories are fixed for V1; users cannot create, rename, or delete categories.
- The core inventory workflows are product creation, Add (purchase/stock addition), Consume, current-stock display, product details, and purchase history.
- Product names must be unique within the same category of a personal inventory; duplicate names in different categories are not prohibited by this category-scoped rule.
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
- Do not assume how service-only expenses (for example, Wi-Fi with no stock quantity) are represented; this remains an open product decision in the PRD.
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
