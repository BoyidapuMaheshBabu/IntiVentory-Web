<!-- IntiVentory Web — repository landing page -->

<p align="center">
  <img src="docs/assets/intiventory-logo.svg" alt="IntiVentory logo" width="560" />
</p>

<h1 align="center">IntiVentory Web</h1>

<p align="center">
  <strong>Online-First Personal Inventory &amp; Spending Tracker</strong><br />
  <em>మన ఇంటి సరుకులు, మన ఇంటి లెక్కలు. (Our household supplies, our household accounts.)</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Web-2F6B62?style=flat-square" alt="Web application" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&amp;logo=react&amp;logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&amp;logo=typescript&amp;logoColor=white" alt="TypeScript 5.7" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&amp;logo=vite&amp;logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Backend-Supabase-3FCF8E?style=flat-square&amp;logo=supabase&amp;logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Status-V1%20Implemented%2C%20Verification%20Pending-E0A33A?style=flat-square" alt="V1 implemented, verification pending" />
</p>

<p align="center">
  <a href="https://github.com/BoyidapuMaheshBabu/IntiVentory-Android">Android companion</a>
  &nbsp;•&nbsp;
  <a href="https://github.com/users/BoyidapuMaheshBabu/projects/4">Product HQ</a>
</p>

---

## Table of Contents

- [Overview](#overview)
- [Product Direction](#product-direction)
- [Current Features](#current-features)
- [Development Status](#development-status)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Developer Setup](#developer-setup)
- [Supabase Configuration](#supabase-configuration)
- [Security Notes](#security-notes)
- [Quality and Verification](#quality-and-verification)
- [Related Projects and Documentation](#related-projects-and-documentation)
- [Developer](#developer)

---

## Overview

**IntiVentory Web** is an online-first personal inventory and spending-tracking application. It helps an individual understand how much stock they have, record purchases and consumption, inspect product purchase history, and track spending derived from inventory purchases.

The product addresses two everyday problems: people may not remember how much of an item is currently available, and purchases made on different days across a week or month are difficult to total when records are scattered across notebooks or inconvenient spreadsheets.

IntiVentory brings product stock, individual purchase records, consumption, and purchase spending together in one simple application.

The web application is a separate React single-page application backed by Supabase (Auth, PostgREST, and PostgreSQL). The V1 feature set described in the [Web PRD](docs/product/PRD.md) is implemented in this repository. **Implementation status is not verification status:** the V1 Verification & Validation lifecycle is planned but has not been executed, and no verification results or passing evidence have been established yet. See [Quality and Verification](#quality-and-verification).

### The IntiVentory Applications

IntiVentory has two independent application repositories:

| Application | Platform | Product approach | Repository |
|---|---|---|---|
| **IntiVentory Android** | Native Android | Offline-first, local device storage | [IntiVentory-Android](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android) |
| **IntiVentory Web** | Web browser | Online-first, Supabase-backed | **This repository** |

Both applications share the IntiVentory product identity, but they have separate codebases and different technical architectures.

> **Cross-platform clarification:** The Web edition has its own email-based accounts, with one personal inventory per account. Shared Android–Web accounts, data migration, and synchronization are not assumed or implemented.

---

## Product Direction

IntiVentory Web V1 is a personal inventory for physical household products, with a simple purchase-spending summary. Each email-authenticated account owns one private inventory.

V1 has four fixed categories:

1. **Food & Kitchen**
2. **Home Care & Cleaning**
3. **Personal Care & Cosmetics**
4. **Others** — physical household products that do not fit the first three categories.

The first release focuses on direct product creation, current stock, Purchase/Add, Consume, product activity history, archive/restore (with permanent deletion only when no history exists), and a current-calendar-month purchase-spending total on Home. Product creation does not require a barcode, external catalogue, or starter suggestions.

Barcode lookup, curated suggestions, low-stock alerts, advanced transaction correction, and detailed Spending analytics are deferred to possible future versions. See the [V1 PRD](docs/product/PRD.md) and [future-version decisions](docs/product/future-decisions/README.md). These documents describe requirements and scope; implementation and verification status are tracked separately in the PRD status table and the [V&V lifecycle](docs/quality/verification/README.md).

The product is not a general finance or bill-management application. Bills, utilities, recharges, rent, subscriptions, service-only charges, long-term household assets, income, and budgets are outside scope.

### Product Principles

1. **Personal inventory first:** Keep everyday inventory tasks understandable and low-friction.
2. **Clear records:** Design stock and spending around reliable, traceable records.
3. **Consistent identity:** Preserve the approved IntiVentory logo, colors, and Telugu tagline.
4. **Security by design:** Enforce access rules at the backend and database boundary, not only in the UI.
5. **Evidence-based verification:** Keep implemented work, executed checks, and verified outcomes distinct.
6. **Honest product status:** Distinguish implemented behavior from proposals, future work, and pending verification.

---

## Current Features

The repository contains the implemented V1 application and backend migrations. All feature areas below are **Implemented — Verification pending** until the V&V lifecycle is executed and reviewed.

### Account and Authentication Experience

- **Sign in:** Email and password sign-in through Supabase Auth when configured.
- **Create account:** Email and password registration with password confirmation and password-strength guidance.
- **Password recovery:** Request a password-reset link by email and handle the recovery flow to set a new password.
- **Session handling:** `AuthContext` loads the initial Supabase session, listens for auth-state changes, exposes the current user, and provides sign-out.
- **Application shell:** An authenticated shell provides Home, category, and product-detail routes with header sign-out; the auth screens show when no session is active.
- **Form behavior:** Email validation, password visibility toggle, required password length guidance, throttling/network error messages, and accessible loading/status feedback.
- **Local preview:** Run the authentication interface without Supabase credentials while clearly explaining that real account access is not configured.

### Inventory, Stock, and Spending Workflows

- **Home:** Displays the current Asia/Kolkata calendar-month purchase-spending total in INR via `home_month_spending`, plus the four fixed category cards with SVG icons and loading/error/retry states.
- **Category view:** Lists active products for the selected category with current stock formatted in base or larger units; supports an Active/Archived toggle, archived badges, loading/empty/error states, and the Add product dialog.
- **Add product:** Creates a product from a name and one fixed measurement dimension (Mass, Liquid, or Count/Units). The category is read-only from the category screen; the frontend checks the 40-grapheme name limit and maps duplicate-name errors from the database.
- **Product detail:** Shows product identity, category, measurement dimension, current stock, total purchase spending, and combined chronological Purchase/Add and Consume history with All/Purchases/Consumes filters and loading/not-found/error states.
- **Purchase/Add:** Records a quantity in the dimension's supported unit and an INR amount (₹0 valid) through the `add_purchase` RPC, refreshes stock/history, and rejects invalid quantities/amounts.
- **Consume:** Records consumption through the `consume` RPC, rejects quantities not representable in base units, shows an insufficient-stock alert, and refreshes stock/history on success.
- **Product lifecycle:** Supports Archive (confirmation) and Restore, hides archived rows from the Active list, keeps archived products in the Archived view with intact stock/history, and offers permanent Delete only when no activity history exists, with confirmation and backend guard.

### Database and Backend Foundation

The version-controlled migrations define:

- `public.profiles` linked to `auth.users`, with owner-scoped RLS policies and a new-user trigger (`handle_new_user`).
- `public.products` with fixed category/dimension/unit constraints, nonnegative base-unit `balance`, archive flag, base-unit `unit`, category-scoped normalized `name_key` uniqueness, and owner-scoped RLS.
- `public.activities` as an append-only ledger (owner-scoped select/insert RLS; no update/delete policies) with quantity, entered unit, amount in paise for purchases, server timestamps, and product foreign key protection.
- RPC functions `create_product`, `add_purchase`, `consume`, `archive_product`, `restore_product`, `delete_product_if_empty`, and `home_month_spending`, using `SECURITY INVOKER` with owner checks and execute granted to `authenticated` after revoking the default `PUBLIC` grant (the spending RPC also explicitly revokes `anon`).
- Transactional stock updates in `add_purchase`/`consume`, base-unit conversion (`g`/`kg`, `ml`/`L`, `units`), exact paise storage, archive/history-preservation rules, and Asia/Kolkata month boundaries for Home spending.

Migrations are present in the repository. Apply and verify them in the intended Supabase environment before relying on them with real user data.

---

## Development Status

The following reflects the repository implementation as reviewed on **26 December 2026**. Status vocabulary: **Implemented**, **Verification pending**, **Verified**, **Pending**. No V1 area has been marked **Verified** because the verification lifecycle has not been executed.

| Area | Status | Notes |
|---|---|---|
| React + TypeScript + Vite foundation | Implemented | Application scaffold, routing, components, styles, and build script |
| Authentication screens and session context | Implemented — Verification pending | Sign in, sign up, reset/update password, session tracking, sign-out; real Auth behavior and configuration still require execution evidence |
| Supabase Auth/PostgREST/PostgreSQL integration | Implemented — Verification pending | Browser Supabase client; Auth and data access use Supabase APIs and RPCs |
| Profiles migration and new-user trigger | Implemented — Verification pending | Owner-scoped RLS and hardened trigger migration present |
| Inventory schema, constraints, and RLS | Implemented — Verification pending | `products` and `activities` tables, policies, indexes; direct-access and integrity edge cases require verification |
| Purchase/Add and Consume workflows | Implemented — Verification pending | Frontend dialogs and backend RPCs present; atomicity, validation, and isolation require verification |
| Product history and lifecycle | Implemented — Verification pending | Combined history filters, archive/restore, delete-if-empty UI and RPCs present |
| Home current-month purchase spending | Implemented — Verification pending | `home_month_spending` RPC, Home UI, Asia/Kolkata boundaries present |
| Automated test suite | Implemented (authored) — Verification pending | 10 Vitest files authored; tests not executed as part of the V&V planning cycle; no pass/fail results established |
| V1 Verification & Validation lifecycle | Pending | Phases 00–07 planned in [Verification Lifecycle](docs/quality/verification/README.md); not started |
| Production deployment | Pending | Hosting decision and deployment pipeline not configured |

The existing Android application's completed features should not be read as completed or verified web features. The web edition maintains its own implementation and verification evidence.

---

## Architecture

The application is a React single-page application (React Router) that communicates directly with Supabase through `@supabase/supabase-js`. There is no custom backend server, custom HTTP API, or Edge Functions directory in this repository. Supabase provides Auth, PostgREST access to PostgreSQL tables, and PostgreSQL RPC functions. RLS policies and function grants enforce the owner-scoped access boundary in the database, though this boundary remains **Verification pending**.

### Current System Flow

```mermaid
flowchart TD
    Visitor["Visitor"] --> SPA["React SPA · React 19 · Vite"]
    SPA --> AuthContext["AuthContext session state"]
    SPA --> SupabaseJS["@supabase/supabase-js"]
    AuthContext --> SupabaseJS
    SupabaseJS --> Auth["Supabase Auth"]
    SupabaseJS --> REST["Supabase PostgREST"]
    SupabaseJS --> RPC["PostgreSQL RPC functions"]
    Auth --> Users["auth.users"]
    Users --> Trigger["handle_new_user trigger"]
    Trigger --> Profiles["public.profiles"]
    REST --> Tables["public.products · public.activities · RLS"]
    RPC --> Tables
```

### Current Architectural Boundaries

- **Frontend:** React 19 + TypeScript 5.7 + Vite 6 with React Router routes in `AppShell` (`/`, `/category/:categoryId`, `/product/:productId`, wildcard redirect).
- **Authentication context:** `AuthContext` loads the initial session, listens for auth-state changes, exposes the user, and signs out. `App.tsx` renders the auth screens or `AppShell` based on session state; `ProtectedRoute.tsx` exists but is not currently referenced.
- **Supabase client:** `src/lib/supabase.ts` creates a browser client only when both `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are present; otherwise the app runs in clearly labeled preview mode.
- **Data access:** Category/ProductDetail use PostgREST table queries; mutations and Home spending use PostgreSQL RPCs with explicit parameter names.
- **Database:** six checked-in migrations define tables, constraints, indexes, RLS, trigger hardening, and RPCs. There are no Edge Functions or custom server routes.
- **Hosting:** not yet selected; no production deployment pipeline exists.

For implementation details, see [System Design](docs/architecture/system-design.md); for exact table/RPC contracts, see [API and Integration Notes](docs/api/contracts.md).

---

## Technology Stack

| Layer | Technology | Role |
|---|---|---|
| UI library | React 19 | Component-based web interface |
| Language | TypeScript 5.7 | Typed application code |
| Routing | React Router | Client-side routes and navigation |
| Build and development | Vite 6 | Local server and production builds |
| Styling | CSS | Application styling and responsive layouts |
| Authentication | Supabase Auth | Email/password accounts, sessions, password recovery |
| Backend platform | Supabase | Managed Auth, PostgREST, and PostgreSQL |
| Database | PostgreSQL | Tables, constraints, RLS policies, RPC functions |
| Frontend integration | `@supabase/supabase-js` | Browser-to-Supabase communication |
| Database workflow | Supabase CLI | Local development and versioned migrations |
| Unit/component tests | Vitest, Testing Library, jsdom | Authored test suite; results not yet established |
| Package manager | npm | Dependency installation and scripts |
| Runtime | Node.js 20+ | Development and build environment |

---

## Project Structure

The following is the main structure of the current repository:

```text
IntiVentory-Web/
├── .env.example                   # Environment variable template
├── package.json                   # Dependencies and npm scripts
├── index.html                     # Vite HTML entry point
├── vite.config.ts                 # Vite configuration
├── vitest.config.ts               # Vitest configuration
├── tsconfig.json                  # TypeScript configuration
├── PRODUCT.md                     # Product context and constraints
├── README.md                      # Repository overview and setup
│
├── src/
│   ├── App.tsx                    # Auth screens, recovery flow, session gating
│   ├── main.tsx                   # React entry point with router and AuthProvider
│   ├── styles.css                 # Application styles
│   ├── components/
│   │   ├── AddProductForm.tsx     # Add product dialog
│   │   ├── AppShell.tsx           # Authenticated header and routes
│   │   ├── CategoryIcon.tsx       # Four fixed category SVG icons
│   │   ├── ConfirmDialog.tsx      # Shared confirmation dialog
│   │   ├── ProtectedRoute.tsx     # Route guard component (currently unreferenced)
│   │   └── StockActionForm.tsx    # Purchase and Consume dialog
│   ├── context/
│   │   └── AuthContext.tsx        # Session context and sign-out
│   ├── lib/
│   │   ├── categories.ts          # Fixed category definitions
│   │   ├── format.ts              # INR and IST date/time formatting
│   │   ├── formatQuantity.ts      # Stock display formatting
│   │   ├── passwordStrength.ts    # Password-strength scoring
│   │   └── supabase.ts            # Browser Supabase client
│   ├── pages/
│   │   ├── Home.tsx               # Monthly spending + category cards
│   │   ├── Category.tsx           # Active/archived product list + add
│   │   └── ProductDetail.tsx      # Stock, history, actions, lifecycle
│   └── types/
│       └── database.ts            # Generated-style database types
│
├── tests/                         # 10 authored Vitest files (unit/component/integration)
│
├── supabase/
│   ├── config.jsonc               # Local Supabase configuration
│   └── migrations/
│       ├── 20261127000000_create_profiles_table.sql
│       ├── 20261218070324_create_products_table.sql
│       ├── 20261218071236_create_activities_table.sql
│       ├── 20261218080452_create_product_lifecycle_rpcs.sql
│       ├── 20261218081445_harden_handle_new_user.sql
│       └── 20261218082752_create_home_month_spending_rpc.sql
│
└── docs/
    ├── README.md                  # Technical documentation index
    ├── product/                   # PRD, V1 decision status, future decisions, baseline
    ├── architecture/              # System design
    ├── design/                    # Design references
    ├── security/                  # Authentication and secret handling
    ├── api/                       # API and integration contracts
    ├── operations/                # Environment and deployment notes
    ├── quality/
    │   ├── test-strategy.md       # Test strategy and authored suite inventory
    │   └── verification/          # V1 V&V lifecycle plan
    ├── development/
    │   ├── working-approach.md    # Owner-led workflow and approval gates
    │   └── screenshots/           # Phase design-review reference captures
    └── assets/                    # Approved SVG app icon and logo
```

---

## Developer Setup

### Prerequisites

- **Node.js:** Version 20 or newer.
- **npm:** Installed with Node.js.
- **Git:** To clone and manage the repository.
- **Supabase:** A configured hosted project or the local Supabase stack for real authentication and inventory data.
- **Docker:** Required only when running the local Supabase stack.

### 1. Clone the Repository

```bash
git clone https://github.com/BoyidapuMaheshBabu/IntiVentory-Web.git
cd IntiVentory-Web
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a local environment file from the template.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux:**

```bash
cp .env.example .env.local
```

Add the Supabase URL and browser-safe publishable key to `.env.local`. See [Environment Configuration](docs/operations/environments.md).

### 4. Start the Development Server

```bash
npm run dev
```

Vite normally serves the application at:

```text
http://localhost:5173
```

### 5. Build and Preview

Run the TypeScript check and production build:

```bash
npm run build
```

Preview the generated production build locally:

```bash
npm run preview
```

### 6. Tests

The repository contains a Vitest suite. Running `npm test` executes unit/component tests plus live-Supabase integration tests that create auth users and inventory data in the configured Supabase environment. Use only an approved local or dedicated test project, and review [Test Strategy](docs/quality/test-strategy.md) before running them.

```bash
npm test
```

No test results are claimed by this README; the V&V lifecycle has not been executed.

> **Preview mode:** When the Supabase URL or publishable key is missing, the authentication interface can still be explored, but real sign-in, registration, password recovery, and inventory data access are unavailable. The app displays a configuration notice rather than pretending an account operation succeeded.

---

## Supabase Configuration

The project uses two browser environment variables:

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project API URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser-safe Supabase publishable key |

For a hosted Supabase project, copy the project URL and publishable key from its dashboard.

For local development, start the local Supabase stack from the repository root when Docker is available:

```bash
npx supabase start
npx supabase status
```

Use the local API URL and publishable key reported by the CLI in `.env.local`. The local API URL is normally `http://127.0.0.1:54321` with the checked-in configuration.

To stop the local services when they are not needed:

```bash
npx supabase stop
```

Database changes belong in version-controlled files under `supabase/migrations/`. The migrations define `profiles`, `products`, `activities`, RLS policies, triggers, and RPC functions. Review and apply them in the intended Supabase environment, and verify their behavior before using real user records.

---

## Security Notes

Authentication and each user's inventory records require backend-enforced access control. The repository contains implemented controls—Supabase Auth, RLS on `profiles`/`products`/`activities`, RPC execute grants to `authenticated` with default `PUBLIC` access revoked (the spending RPC also explicitly revokes `anon`), security-invoker RPCs, and an immutable activity ledger policy—but these controls are **Verification pending** and must not be described as verified secure yet. Role/privilege behavior against actual Supabase defaults requires Phase 04 verification.

- **Never commit `.env.local`** or other files containing local credentials.
- **Never expose a Supabase secret key or legacy `service_role` key** in frontend code, a `VITE_*` variable, or a browser bundle.
- The Supabase publishable key is designed for browser use; it does not replace database authorization.
- Enable and verify Row Level Security for every exposed table containing user data.
- Do not rely on frontend route guards or form validation as the only security boundary.
- Verify email confirmation, password recovery redirects, password policy, and authentication settings against the actual Supabase environment.
- Treat direct PostgREST access, RLS edge cases, and test-data handling as security/verification work planned in [V&V Phase 04](docs/quality/verification/README.md#phase-04--authentication--security-verification).

Read [Authentication and Secret Handling](docs/security/authentication.md) for setup and current implementation notes.

---

## Quality and Verification

The current repository includes a production build command:

```bash
npm run build
```

This runs the TypeScript check and creates the Vite production build.

The repository also contains **10 authored Vitest test files** under `tests/`: pure unit tests for formatting/password scoring, jsdom component tests for auth/category/Home/product detail flows, and live-Supabase integration tests for products, stock operations, lifecycle RPCs, and monthly spending. These are **authored assets**, not verified results. No tests were executed as part of the current V&V planning cycle, and no pass/fail results are established here. Playwright/browser E2E, CI workflows, coverage reporting, and a lint script are not configured.

The [V1 Verification & Validation Lifecycle](docs/quality/verification/README.md) defines the planned phases 00–07, test ID/record conventions, evidence rules, and completion criteria. It is a planning document: the lifecycle is not started, no verification report exists, and no V1 area should be labeled **Verified** yet.

Do not treat a successful frontend build, the presence of SQL policies, or the existence of test files as proof that authentication, authorization, stock integrity, spending calculations, or future business workflows are fully verified.

---

## Related Projects and Documentation

### Related Projects

| Resource | Purpose |
|---|---|
| [IntiVentory Android](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android) | Existing native Android edition |
| [IntiVentory Product HQ](https://github.com/users/BoyidapuMaheshBabu/projects/4) | Product planning, roadmap, issues, and delivery tracking |
| [Developer GitHub Profile](https://github.com/BoyidapuMaheshBabu) | Project owner and other work |

### Web Technical Documentation

| Document | Description |
|---|---|
| [Web PRD](docs/product/PRD.md) | Authoritative V1 product scope, workflows, validation rules, and implementation status |
| [V1 Decision Status](docs/product/open-questions.md) | Confirms V1 product decisions and technical verification focus |
| [Future-version decisions](docs/product/future-decisions/README.md) | Deferred product and technical candidates grouped by possible future version |
| [PRODUCT.md](PRODUCT.md) | Concise product context derived from the Web PRD, plus platform and brand constraints |
| [Cross-Platform Product Baseline](docs/product/product-baseline.md) | Dated overview of Android and Web, implementation status, constraints, and workflow |
| [Documentation Index](docs/README.md) | Structure and conventions for web technical documentation |
| [System Design](docs/architecture/system-design.md) | Current application architecture, data model, and implementation boundaries |
| [Login Page Brief](docs/design/login-page.md) | Authentication experience, layout, states, and visual direction |
| [Authentication Setup](docs/security/authentication.md) | Environment setup, browser key rules, and current auth implementation/verification notes |
| [API and Integration Notes](docs/api/contracts.md) | Implemented Supabase table, RPC, and auth contracts plus deferred integrations |
| [Environment Guide](docs/operations/environments.md) | Local, preview, and production environment expectations |
| [Deployment Notes](docs/operations/deployment.md) | Hosting status and deployment requirements |
| [Test Strategy](docs/quality/test-strategy.md) | Existing test suite inventory, V1 test priorities, and coverage gaps |
| [V1 Verification & Validation Lifecycle](docs/quality/verification/README.md) | Planning-only V&V lifecycle (Phases 00–07); no verification executed |

Product requirements, prioritization, and product decisions are coordinated through the Product HQ. This repository's `docs/` directory records technical guidance and the current implementation/verification planning state.

---

## Developer

**Boyidapu Mahesh Babu**  
Project owner and developer

[GitHub Profile](https://github.com/BoyidapuMaheshBabu)

---

<p align="center">
  <strong>IntiVentory</strong><br />
  <em>మన ఇంటి సరుకులు, మన ఇంటి లెక్కలు.</em><br />
  Built to bring more clarity to personal inventory and purchase spending.
</p>
