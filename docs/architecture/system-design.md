# System Design

## Current Implementation (verified repository boundary: 2026-12-06)

- **Frontend:** React 19 + TypeScript + Vite 6 (Node.js 20+).
- **Authentication:** Supabase JavaScript client integrated with the authentication UI.
- **Session management:** `AuthContext` tracks the session, current user, loading state, and sign-out.
- **Protected application boundary:** `ProtectedRoute` exists; an authenticated product shell and inventory navigation are not yet implemented.
- **Database:** The checked-in migration creates `public.profiles`, linked to `auth.users), with owner-scoped Row Level Security (RLS) policies and a profile-creation trigger.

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

## Architecture Notes

- The repository uses a React/Vite single-page application with Supabase client integration.
- Supabase/PostgreSQL is the selected backend platform.
- Do not add a custom backend, API layer, tables, functions, or libraries without reviewing the product requirements and obtaining owner approval where the choice changes the architecture or product behavior.
- The exact inventory schema, transaction model, atomic Add/Consume implementation, and RLS policies require a separate technical design.
- Earlier Next.js/Tailwind/shadcn proposals were not adopted. Migration would require an explicit decision and rationale.

## Source Control and Runtime

- **Version control:** Git + GitHub (`main`).
- **Package manager:** npm.
- **Runtime:** Node.js 20+.

## Hosting

Not yet selected. Assess free-tier limits and billing conditions before selection.
