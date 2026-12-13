# IntiVentory Web Documentation

This folder contains the authoritative Web product requirements and supporting technical documentation. The product specification, implementation details, design references, and working process have separate responsibilities.

## Structure

```text
docs/
├── README.md
├── product/
│   ├── PRD.md
│   ├── open-questions.md
│   ├── product-baseline.md
│   └── money-management.md
├── development/
│   └── working-approach.md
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
├── post-completion/
│   └── product-demo-video.md
└── assets/
    ├── intiventory-app-icon.svg
    └── intiventory-logo.svg
```

## Source of Truth and Document Responsibilities

| Document | Responsibility |
|---|---|
| [Product Requirements Document](product/PRD.md) | **Single authoritative source** for IntiVentory Web purpose, user model, categories, workflows, validation, scope, and open product decisions |
| [Open Product & Technical Questions](product/open-questions.md) | Consolidated working register of unanswered owner decisions, Android-to-Web parity checks, and technical questions; subordinate to the PRD |
| [PRODUCT.md](../PRODUCT.md) | Concise Impeccable product context derived from the Web PRD, with platform and brand constraints; not a competing specification |
| [Cross-platform product baseline](product/product-baseline.md) | Dated context about the separate Android and Web applications, their verified status, and cross-platform boundaries |
| [Purchase Spending notes](product/money-management.md) | Supporting notes for spending derived only from inventory Purchase/Add records; not a general money-management specification |
| [System design](architecture/system-design.md) | Current technical implementation and future architecture boundaries |
| [API and integration notes](api/contracts.md) | Inventory integration boundaries, including the accepted but unimplemented barcode-scanning and external product-lookup direction |
| [Design references](design/README.md) | Visual references and their approval/implementation status; they do not override product behavior |
| [Owner-led working approach](development/working-approach.md) | Planning, Penpot review, phase branches, implementation, verification, and approval gates |
| [Post-completion product demo video](post-completion/product-demo-video.md) | Deferred brief for producing an approved, portfolio-ready IntiVentory Web demonstration video after MVP completion |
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

Keep technical documentation synchronized with the code that actually exists. Keep the Web PRD as the single product requirements authority. Use GitHub Issues for actionable work, Pull Requests for reviewed changes, and the Product HQ Project for cross-repository coordination.
