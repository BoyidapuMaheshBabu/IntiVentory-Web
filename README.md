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
  <img src="https://img.shields.io/badge/Status-Foundation%20in%20Progress-E0A33A?style=flat-square" alt="Foundation in progress" />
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

**IntiVentory Web** is an online-first personal inventory and spending-tracking application. It helps an individual understand how much stock they have, record purchases and consumption, inspect product purchase history, and track spending over time.

The product addresses two everyday problems: people may not remember how much of an item is currently available, and purchases made on different days across a week or month are difficult to total when records are scattered across notebooks or inconvenient spreadsheets.

IntiVentory brings product stock, individual purchase records, consumption, and purchase spending together in one simple application.

The web application is being developed as a separate React application with Supabase as its selected backend platform. Its current development focus is the account and authentication foundation.

### The IntiVentory Applications

IntiVentory has two independent application repositories:

| Application | Platform | Product approach | Repository |
|---|---|---|---|
| **IntiVentory Android** | Native Android | Offline-first, local device storage | [IntiVentory-Android](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android) |
| **IntiVentory Web** | Web browser | Online-first, Supabase-backed foundation | **This repository** |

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

The first release focuses on direct product creation, current stock, Purchase/Add, Consume, product activity history, archive/restore, and a current-calendar-month purchase-spending total on Home. Product creation does not require a barcode, external catalogue, or starter suggestions.

Barcode lookup, curated suggestions, low-stock alerts, advanced transaction correction, and detailed Spending analytics are deferred to possible future versions. See the [V1 PRD](docs/product/PRD.md) and [future-version decisions](docs/product/future-decisions/README.md). These documents describe requirements and scope; they do not claim that inventory workflows are already implemented.

The product is not a general finance or bill-management application. Bills, utilities, recharges, rent, subscriptions, service-only charges, long-term household assets, income, and budgets are outside scope.

### Product Principles

1. **Personal inventory first:** Keep everyday inventory tasks understandable and low-friction.
2. **Clear records:** Design stock and spending around reliable, traceable records.
3. **Consistent identity:** Preserve the approved IntiVentory logo, colors, and Telugu tagline.
4. **Security by design:** Enforce access rules at the backend and database boundary, not only in the UI.
5. **Incremental delivery:** Build and verify the foundation before adding inventory and inventory-purchase-spending workflows.
6. **Honest product status:** Distinguish implemented behavior from proposals and future work.

---

## Current Features

The web repository is currently focused on the authentication entry experience.

### Account and Authentication Experience

- **Sign in:** Email and password sign-in through Supabase Auth when configured.
- **Create account:** Email and password registration with password confirmation.
- **Password recovery:** Request a password-reset link by email.
- **Password update:** Handle the recovery flow and submit a new password.
- **Form validation:** Validate email input and provide password-strength guidance.
- **Password visibility:** Show or hide password fields when entering credentials.
- **User feedback:** Display loading, success, information, and error states with clear recovery guidance.
- **Session foundation:** Maintain the current Supabase session and expose the authenticated user to the application.
- **Local preview:** Run the authentication interface without credentials while clearly explaining that real account access is not configured.

### Initial Backend Foundation

- Supabase JavaScript client configured through environment variables.
- Supabase Auth integration in the frontend.
- An initial `public.profiles` table migration linked to authenticated users.
- Row Level Security policies in that migration for users to access their own profile records.
- A database trigger that creates a profile record when a new Auth user is created.

The migration is present in the repository. Apply and verify migrations in the intended Supabase environment before relying on them with real user data.

---

## Development Status

The following reflects the web repository's implementation boundary as reviewed on **16 December 2026**.

| Area | Status | Notes |
|---|---|---|
| React + TypeScript + Vite foundation | ✅ Implemented | Application scaffold and local development scripts |
| Authentication screens | ✅ Implemented | Sign in, sign up, reset password, and update password |
| Supabase Auth client integration | 🧩 Integrated | Live email and recovery behavior still requires environment and provider configuration verification |
| Authentication session context | ✅ Implemented | Initial session loading, auth-state updates, and sign-out |
| Initial user profile migration | ✅ Added | Profile table, owner-scoped RLS policies, and new-user trigger |
| Per-account inventory ownership | ✅ Defined | One personal inventory per email-authenticated account; inventory implementation remains pending |
| Inventory catalogue and stock records | ⏳ Not implemented | Product and stock data model is future work |
| Add / Consume stock workflows | ⏳ Not implemented | No stock movement implementation yet |
| Current-month purchase spending summary | ⏳ Not implemented | Android reference is recorded in the PRD; Web dashboard remains pending |
| Automated test suite | ⏳ Not configured | Test strategy is documented; test tooling is not yet established |
| Production deployment | ⏳ Not configured | Hosting decision and deployment pipeline remain open |

The existing Android application's completed features should not be read as completed web features. The web edition will establish and verify its own product and engineering foundations.

---

## Architecture

The current web application is a React single-page application. Authentication UI communicates with Supabase through the official JavaScript client. The authentication context makes the current session available to the React application.

### Current Authentication Flow

```mermaid
flowchart TD
    Visitor["Visitor"] --> UI["React Authentication UI"]
    UI --> Client["Supabase JavaScript Client"]
    Client --> Auth["Supabase Auth"]
    Auth --> Session["Session and User"]
    Session --> Context["AuthContext"]
    Context --> App["Protected Application Surface"]
    Auth --> Profile["Initial Profile Record"]
    Profile --> DB["PostgreSQL · profiles"]
```

### Current Architectural Boundaries

- **Frontend:** React components and application state render the user interface.
- **Authentication context:** `AuthContext` loads and listens for Supabase session changes.
- **Supabase client:** `src/lib/supabase.ts` creates a browser client only when the required environment values are present.
- **Database foundation:** Supabase migrations define the initial profile table and its user-scoped policies.
- **Future domain data:** Product, purchase, consumption, and spending data models have not yet been implemented. Their requirements are recorded in the Web PRD.

The project currently uses a React/Vite architecture. A different framework or UI stack should not be assumed from exploratory proposals.

For more detail, see [System Design](docs/architecture/system-design.md).

---

## Technology Stack

| Layer | Technology | Role |
|---|---|---|
| UI library | React 19 | Component-based web interface |
| Language | TypeScript 5.7 | Typed application code |
| Build and development | Vite 6 | Local server and production builds |
| Styling | CSS | Application styling and responsive layouts |
| Authentication | Supabase Auth | Account and session foundation |
| Backend platform | Supabase | Managed backend services |
| Database | PostgreSQL | Relational data foundation |
| Frontend integration | `@supabase/supabase-js` | Browser-to-Supabase communication |
| Database workflow | Supabase CLI | Local development and migrations |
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
├── PRODUCT.md                     # Product context and constraints
├── README.md                      # Repository overview and setup
│
├── src/
│   ├── App.tsx                    # Authentication views and interactions
│   ├── main.tsx                   # React application entry point
│   ├── styles.css                 # Application styles
│   ├── components/
│   │   └── ProtectedRoute.tsx     # Protected route boundary
│   ├── context/
│   │   └── AuthContext.tsx        # Authentication session context
│   └── lib/
│       └── supabase.ts            # Supabase browser client
│
├── supabase/
│   ├── config.jsonc               # Local Supabase configuration
│   └── migrations/
│       └── 20261127000000_create_profiles_table.sql
│
└── docs/
    ├── README.md                  # Technical documentation index
    ├── product/
    │   ├── PRD.md                  # Authoritative Web product requirements
    │   ├── product-baseline.md
    │   └── money-management.md
    ├── architecture/
    │   └── system-design.md
    ├── design/
    │   ├── README.md
    │   ├── home-inventory-screen.svg
    │   └── login-page.md
    ├── security/
    │   └── authentication.md
    ├── api/
    │   └── contracts.md
    ├── operations/
    │   ├── deployment.md
    │   └── environments.md
    ├── quality/
    │   └── test-strategy.md
    └── assets/
        ├── intiventory-app-icon.svg
        └── intiventory-logo.svg
```

---

## Developer Setup

### Prerequisites

- **Node.js:** Version 20 or newer.
- **npm:** Installed with Node.js.
- **Git:** To clone and manage the repository.
- **Supabase:** A configured hosted project or the local Supabase stack for real authentication testing.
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

> **Preview mode:** When the Supabase URL or publishable key is missing, the authentication interface can still be explored, but real sign-in, registration, and password recovery are unavailable. The app displays a configuration notice rather than pretending an account operation succeeded.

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

Database changes belong in version-controlled files under `supabase/migrations/`. Review the migration and verify its policies in the target environment before using real user records.

---

## Security Notes

Authentication and each user's inventory records require backend-enforced access control.

- **Never commit `.env.local`** or other files containing local credentials.
- **Never expose a Supabase secret key or legacy `service_role` key** in frontend code, a `VITE_*` variable, or a browser bundle.
- The Supabase publishable key is designed for browser use; it does not replace database authorization.
- Enable and verify Row Level Security for every exposed table containing user data.
- The initial profile migration defines user-scoped policies for `public.profiles`; this does not mean future inventory or purchase tables are already protected.
- Do not rely on frontend route guards or form validation as the only security boundary.
- Verify email confirmation, password recovery redirects, and authentication settings against the actual Supabase environment.

Read [Authentication and Secret Handling](docs/security/authentication.md) before expanding the data model. Design and review an inventory-specific threat model when its data model is defined.

---

## Quality and Verification

The current repository includes a production build command:

```bash
npm run build
```

This runs TypeScript validation and creates the Vite production build.

An automated unit, integration, or end-to-end test suite has not yet been configured. The documented [Test Strategy](docs/quality/test-strategy.md) identifies important areas for future verification, including authentication behavior, per-user data isolation, stock integrity, purchase history, and spending calculations.

Do not treat a successful frontend build as proof that Supabase authentication, database policies, or future business workflows are fully verified.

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
| [Web PRD](docs/product/PRD.md) | Authoritative V1 product scope, workflows, validation rules, and implementation boundary |
| [V1 Decision Status](docs/product/open-questions.md) | Confirms that no unresolved product-owner decision blocks the initial V1 plan |
| [Future-version decisions](docs/product/future-decisions/README.md) | Deferred product and technical candidates grouped by possible future version |
| [PRODUCT.md](PRODUCT.md) | Concise Impeccable context derived from the Web PRD, plus platform and brand constraints |
| [Cross-Platform Product Baseline](docs/product/product-baseline.md) | Dated overview of Android and Web, verified status, constraints, open questions, and GitHub workflow |
| [Documentation Index](docs/README.md) | Structure and conventions for web technical documentation |
| [System Design](docs/architecture/system-design.md) | Current application architecture and implementation boundaries |
| [Login Page Brief](docs/design/login-page.md) | Authentication experience, layout, states, and visual direction |
| [Authentication Setup](docs/security/authentication.md) | Environment setup, browser key rules, and auth configuration |
| [API and Integration Notes](docs/api/contracts.md) | Current integrations and future API decisions |
| [Environment Guide](docs/operations/environments.md) | Local, preview, and production environment expectations |
| [Deployment Notes](docs/operations/deployment.md) | Hosting status and deployment requirements |
| [Test Strategy](docs/quality/test-strategy.md) | Verification priorities and future test conventions |

Product requirements, prioritization, and product decisions are coordinated through the Product HQ. This repository's `docs/` directory records technical guidance and the current implementation.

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
