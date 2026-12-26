# IntiVentory Web Documentation

This folder contains the authoritative Web product requirements and supporting technical documentation. The product specification, implementation details, design references, and working process have separate responsibilities.

## Structure

```text
docs/
├── README.md
├── product/
│   ├── PRD.md
│   ├── open-questions.md
│   ├── future-decisions/
│   │   ├── README.md
│   │   ├── v1.1.md
│   │   ├── v2.md
│   │   └── later.md
│   ├── product-baseline.md
│   └── money-management.md
├── development/
│   ├── working-approach.md
│   └── screenshots/
│       ├── phase-09-stock-operations/
│       └── phase-10-product-lifecycle/
├── architecture/
│   └── system-design.md
├── design/
│   ├── README.md
│   └── login-page.md
├── security/
│   └── authentication.md
├── api/
│   └── contracts.md
├── operations/
│   ├── deployment.md
│   └── environments.md
├── quality/
│   ├── test-strategy.md
│   └── verification/
│       └── README.md
└── assets/
    ├── intiventory-app-icon.svg
    └── intiventory-logo.svg
```

## Source of Truth and Document Responsibilities

| Document | Responsibility |
|---|---|
| [Product Requirements Document](product/PRD.md) | **Single authoritative source** for the focused V1 product scope, approved behavior, validation, and implementation/verification status summary |
| [V1 Decision Status](product/open-questions.md) | Confirms the current V1 decision baseline; technical design topics are implemented and verification pending |
| [Future-version decisions](product/future-decisions/README.md) | Deferred product ideas and previously open questions grouped under provisional future-version buckets |
| [PRODUCT.md](../PRODUCT.md) | Concise product context derived from the Web PRD, with platform and brand constraints; not a competing specification |
| [Cross-platform product baseline](product/product-baseline.md) | Dated cross-platform snapshot with a Web baseline note; current Web status is tracked from the PRD and verification plan |
| [Purchase Spending notes](product/money-management.md) | Future-version concept for detailed spending analytics; V1 includes only the Home monthly purchase-spending total |
| [System design](architecture/system-design.md) | Implemented React/Supabase architecture, data model, RPCs, and verification boundaries |
| [API and integration notes](api/contracts.md) | Implemented Supabase table, auth, and RPC contracts plus deferred integrations |
| [Design references](design/README.md) | Visual references and design-review screenshot locations; design captures are not verification evidence |
| [Authentication and secret handling](security/authentication.md) | Local configuration, browser-key rules, implemented auth boundary, and verification-pending security topics |
| [Test strategy](quality/test-strategy.md) | Existing Vitest suite inventory, coverage gaps, and V1 test priorities |
| [V1 Verification & Validation Lifecycle](quality/verification/README.md) | Planning-only V&V lifecycle (Phases 00–07), test IDs/record format, evidence rules; not executed |
| [Environment guide](operations/environments.md) | Local, preview, and production environment expectations |
| [Deployment notes](operations/deployment.md) | Hosting status and deployment requirements |
| [Owner-led working approach](development/working-approach.md) | Three-party roles, phase branches, implementation, screenshot-based design review in the PR, verification, and approval gates |
| [AGENTS.md](../AGENTS.md) | Coding-agent rules, including the requirement to follow the PRD |

## Shared Product Identity

IntiVentory Android and IntiVentory Web share the product identity but remain separate application implementations.

- Reuse the existing IntiVentory brand identity and app icon from the Android project.
- Do not invent a separate web logo or create a replacement icon.
- Keep the brand identity consistent while adapting layouts and interactions to each platform.
- Do not assume shared accounts, data synchronization, or cross-platform migration.

## Shared Brand Assets

The original IntiVentory SVG assets from the Android repository are stored in `docs/assets/`:

- `intiventory-app-icon.svg` — app icon.
- `intiventory-logo.svg` — full logo lockup.

These are reused as-is. Do not generate or substitute a different logo. Any future web-specific adaptations should preserve the approved brand identity and be reviewed separately.

## Working Principle

Keep technical documentation synchronized with the code that actually exists. Keep the Web PRD as the single product requirements authority. Separate **Implemented** work from **Verified** outcomes; verification results require executed evidence recorded through the [V&V lifecycle](quality/verification/README.md). Use GitHub Issues for actionable work, Pull Requests for reviewed changes, and the Product HQ Project for cross-repository coordination.
