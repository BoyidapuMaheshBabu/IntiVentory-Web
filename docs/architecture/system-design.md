# System Design

## Current Implementation (repository audit: 2026-12-16)

- **Frontend:** React 19 + TypeScript + Vite 6 (Node.js 20+).
- **Authentication:** Supabase JavaScript client integrated with the authentication UI.
- **Session management:** `AuthContext` tracks the session, current user, loading state, and sign-out.
- **Protected application boundary:** `ProtectedRoute` exists; an authenticated product shell and inventory navigation are not yet implemented.
- **Database:** The checked-in migration creates `public.profiles`, linked to `auth.users`, with owner-scoped Row Level Security (RLS) policies and a profile-creation trigger.

## Product ownership boundary

The [Web PRD](../product/PRD.md) defines the target product model:

- One email-authenticated account owns exactly one personal inventory.
- Each other account has its own independent inventory.
- The Web MVP does not use household membership, invitations, member roles, shared inventory, or multiple inventories per account.
- Inventory and purchase data must be scoped to the authenticated owner.

These are product requirements. They do not mean the inventory data model or inventory-specific RLS policies have already been implemented.

## Not Yet Implemented

- Inventory product schema and product CRUD.
- Purchase/Add and Consume records and their integrity rules.
- Current-stock calculation and product-level purchase history.
- Inventory-specific RLS policies and isolation tests.
- Spending summary calculations and dashboard UI.
- Authenticated app shell and inventory navigation.
- Automated test framework and test suite.
- Production deployment configuration.

## V1 Architecture Boundary

- Use the existing React + TypeScript + Vite frontend and Supabase/PostgreSQL backend.
- Build only the focused V1 workflows defined in the [PRD](../product/PRD.md).
- Do not add barcode scanning, external product lookup, starter catalogues, low-stock alert systems, advanced transaction correction, or detailed Spending analytics to V1.
- Do not introduce another backend framework, database, API platform, or paid service without a concrete need and owner approval.

## V1 Technical Design Topics

Before inventory migrations are created, the technical proposal should explain:

- Product, Purchase/Add, and Consume data relationships.
- Safe quantity representation and Mass/Liquid unit conversion.
- Exact INR storage and arithmetic.
- Server-generated transaction timestamps and month-to-date reporting boundaries.
- Atomic Add/Consume operations, including concurrent requests.
- Owner-scoped RLS and backend authorization.
- Database enforcement of the owner-confirmed product-name comparison rules, including archived products.

These are technical design tasks, not invitations to expand V1. Prefer the smallest architecture that satisfies the PRD's correctness and security requirements. If a proposal changes user-visible behavior or an owner-confirmed rule, request owner review before implementing it.

Earlier Next.js/Tailwind/shadcn proposals were not adopted. Migration would require an explicit decision and rationale.

## Source Control and Runtime

- **Version control:** Git + GitHub (`main`).
- **Package manager:** npm.
- **Runtime:** Node.js 20+.

## Hosting

Not yet selected. Assess free-tier limits and billing conditions before selection.
