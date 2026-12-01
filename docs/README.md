# IntiVentory Web Documentation

This folder contains the cross-platform product baseline and the technical documentation for the Web application. Platform-specific implementation details remain in their respective repositories.

## Structure

```text
docs/
├── README.md
├── product/
│   ├── product-baseline.md
│   └── money-management.md
├── development/
│   └── working-approach.md
├── architecture/
│   └── system-design.md
├── design/
│   └── login-page.md
├── security/
│   ├── authentication.md
│   └── threat-model.md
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

Only directories containing tracked documentation are shown above. Add new folders when an approved, useful document exists; avoid empty placeholder directories.

## Where Information Belongs

- **GitHub Projects:** Cross-repository planning, priorities, work status, roadmap views, and delivery coordination.
- **Product baseline:** [product/product-baseline.md](product/product-baseline.md) is the dated overview of the shared product, both application repositories, verified implementation status, current constraints, and open product questions.
- **Money Management product knowledge:** [product/money-management.md](product/money-management.md) records the Web spending-dashboard direction, shared date-range behavior, and decisions still open. It is product context, not an implementation-status report.
- **Owner-led working approach:** [development/working-approach.md](development/working-approach.md) records the required phase-planning, Penpot review, branch, implementation, and merge approval workflow. Repository-level agent instructions are in [AGENTS.md](../AGENTS.md).
- **Web-specific product context:** The root [PRODUCT.md](../PRODUCT.md) records the Web application's purpose, platform direction, and current constraints.
- **Web technical docs:** This folder records the Web implementation, architecture, design, security, API boundaries, operations, and quality guidance.
- **Android technical and product records:** Requirements, architecture, roadmap, progress, and verification evidence remain in the [IntiVentory-Android repository](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android).

Keep proposals visibly distinct from implemented behavior and accepted decisions. The product baseline is a navigation and context layer; it does not replace detailed specifications or Git history.

## Shared Product Identity

IntiVentory Android and IntiVentory Web are two applications for the same product.

- Reuse the existing IntiVentory brand identity and app icon from the Android project.
- Do not invent a separate web logo or create a replacement icon.
- Keep the same brand identity across platforms while adapting layouts and interactions to each platform.

## Shared Brand Assets

The original IntiVentory SVG assets from the Android repository are stored in `docs/assets/`:

- `intiventory-app-icon.svg` — app icon.
- `intiventory-logo.svg` — full logo lockup.

These are reused as-is. Do not generate or substitute a different logo. Any future web-specific adaptations should preserve the approved brand identity and be reviewed separately.

## Working Principle

Keep technical documentation synchronized with the code that actually exists. Use GitHub Issues for actionable work, Pull Requests for reviewed changes, and the Product HQ Project for cross-repository coordination.
