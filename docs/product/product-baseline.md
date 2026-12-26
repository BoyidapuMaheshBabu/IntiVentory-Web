# IntiVentory — Cross-Platform Product Baseline

**Snapshot date:** 2026-11-29  
**Purpose:** Preserve concise cross-platform context and verified implementation boundaries. The Web-specific requirements are authoritative in [docs/product/PRD.md](PRD.md).  
**Coordination workspace:** [IntiVentory Product HQ](https://github.com/users/BoyidapuMaheshBabu/projects/4)

> This is a dated baseline, not a promise that every planned capability exists. Update it when implementation or an accepted product decision changes. Keep platform-specific implementation details in their own repositories.

> **Historical Web-scope note:** This snapshot predates the 2026-12-16 V1 scope reset. For the current Web V1 requirements, use [the authoritative Web PRD](PRD.md) and [deferred product candidates](future-decisions/README.md); older Web feature ideas in this snapshot are not current V1 commitments.

---

## 1. Product identity

| Item | Current understanding |
|---|---|
| Product name | **IntiVentory** |
| Telugu name | ఇంటి వెంటరీ |
| Tagline | మన ఇంటి సరుకులు, మన ఇంటి లెక్కలు. |
| English meaning | Our household supplies, our household accounts. |
| Product purpose | Help an individual manage household items, stock activity, and purchase spending. |
| Product shape | One product direction expressed through separate Android and Web applications. |

The shared product direction covers keeping track of items, recording purchases or stock additions, recording consumption or stock usage, and understanding purchase spending. The Web edition's specific user and inventory model is defined in its PRD.

## 2. Repositories and platform boundaries

| Application | Repository | Current platform approach |
|---|---|---|
| Android | [IntiVentory-Android](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android) | Native Android; offline-first and local-only |
| Web | [IntiVentory-Web](https://github.com/BoyidapuMaheshBabu/IntiVentory-Web) | React web application; online-first, with Supabase (Auth, PostgREST, PostgreSQL) as the backend |

Both applications share the approved IntiVentory product identity. They do **not** currently share an implemented account system or synchronized data model.

**Do not assume any of the following until explicitly designed, implemented, and verified:**
- Android and Web use the same login or account.
- Android data automatically appears in the Web application.
- Web data is available offline or synchronizes back to Android.
- Do not assume shared household membership or shared access in the Web edition; its PRD defines one personal inventory per account and excludes collaboration.

The Android architecture is intentionally local-first and has no remote backend or network communication. The Web application is a separate online-first implementation.

## 3. Existing Android baseline

**Repository:** [IntiVentory-Android](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android)

The Android repository records the core MVP Phases 01–07 as complete and owner-accepted. Its roadmap records physical-device acceptance by the project owner on **2026-11-02**.

### Implemented Android capabilities recorded in the repository

- First-run display-name setup and a time-based home greeting.
- Three fixed household categories: Food & Kitchen, Home Care & Cleaning, and Personal Care & Cosmetics.
- Preset and custom household products.
- Measurement dimensions for mass, liquid, and count, with compatible unit handling.
- Purchase Add and consumption Use transactions.
- Derived stock balances and purchase spending.
- Product transaction history, correction flows, and a 30-minute individual transaction deletion limit.
- Product archive and restore.
- Spending insights with date filters, trend visualization, category share, and top-spending products.
- Local persistence through Room SQLite and Preferences DataStore.

### Android architecture

The documented stack is Kotlin, Jetpack Compose with Material 3, Navigation 3, ViewModels, Coroutines/Flow, Room, and Preferences DataStore. The app is designed to operate offline without a user account or cloud synchronization.

### Android follow-up work visible in GitHub Issues

The following Issues were open when this baseline was prepared:

| Issue | Existing work | Baseline treatment |
|---|---|---|
| [#9](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android/issues/9) | Product search | Future product improvement; review priority before scheduling |
| [#16](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android/issues/16) | Enforce permanent measurement-dimension lock | Correctness / data-integrity follow-up |
| [#17](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android/issues/17) | Honor seeded preferred units | Product behavior / correctness follow-up |
| [#18](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android/issues/18) | Align architecture documentation with implemented foreign-key behavior | Documentation accuracy follow-up |
| [#19](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android/issues/19) | Round average purchase spending to nearest paise | Calculation correctness follow-up |
| [#10](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android/issues/10) | Phase 07 verification and intended-user review | **Status discrepancy to reconcile:** roadmap/progress documents say Phase 07 was completed and owner-accepted on 2026-11-02, while this Issue still appears open |

Do not silently close #10 or assume the discrepancy is harmless. Review the Issue against the recorded acceptance evidence, then update its status or the documentation deliberately.

## 4. Web baseline (refreshed 2026-12-26)

**Repository:** [IntiVentory-Web](https://github.com/BoyidapuMaheshBabu/IntiVentory-Web)

The original 2026-11-29 snapshot recorded only the authentication foundation. As of the 2026-12-26 implementation review, the Web application is built with React 19, TypeScript, Vite 6, React Router, CSS, and the Supabase JavaScript client backed by Supabase Auth, PostgREST, and PostgreSQL. Product requirements and user workflows are defined in [docs/product/PRD.md](PRD.md).

### Implemented Web scope — Verification pending

- React/TypeScript/Vite single-page application with routes for Home, Category, and Product detail; authentication screens and session context (`AuthContext`).
- Supabase Auth integration for sign-in, sign-up, password reset request, recovery/update-password, session loading, auth-state updates, and sign-out, plus local preview mode when configuration is absent.
- Version-controlled Supabase migrations for `profiles`, `products`, and `activities`, constraints/indexes, owner-scoped RLS policies, hardened `handle_new_user` trigger, and RPCs for product creation, stock operations, lifecycle, and monthly spending.
- Fixed four-category presentation (Food & Kitchen, Home Care & Cleaning, Personal Care & Cosmetics, Others) with SVG icons; direct product creation; active/archived category lists.
- Purchase/Add and Consume operations with integer base units and paise amounts, stock integrity guards, product detail with combined history/filters, Archive/Restore/Delete-if-empty lifecycle, and Home current-calendar-month purchase spending in Asia/Kolkata.
- Ten authored Vitest files (unit, jsdom component, and live-Supabase integration) present in `tests/`.

**Verification status:** None of the above is **Verified**. The [V1 Verification & Validation Lifecycle](../quality/verification/README.md) is a planning document (Phases 00–07); no tests were executed in the current cycle and no verification results or passing evidence are established.

### Not part of V1 / Pending

- Curated product suggestions, barcode scanning and external product lookup, low-stock thresholds and notifications, transaction edit/delete/backdating, and advanced Spending analytics are deferred as future product candidates (see [deferred product candidates](future-decisions/README.md) and the [PRD](PRD.md)).
- Household membership/invitations/roles, shared inventory, or multiple inventories per account remain excluded.
- A verified cross-platform account or synchronization system is not implemented.
- Production hosting selection and deployment pipeline remain pending.
- CI workflows, linting, coverage reporting, and browser E2E tooling are not configured; test execution and verification evidence are pending.

The Web repository had no open Issues at the time the original baseline was prepared. New actionable Web work should be recorded as GitHub Issues before it is scheduled.

## 5. Confirmed constraints and working principles

1. **Keep the two applications independent.** Share product intent and visual identity, not unverified technical assumptions.
2. **Preserve Android's local-first behavior.** Cloud services or synchronization require an explicit product and architecture decision; do not retrofit them by assumption.
3. **Keep Web online-first.** Supabase (Auth, PostgREST, PostgreSQL) is the implemented backend; its RLS policies, RPCs, and database boundary are implemented and require verification evidence before being treated as verified secure.
4. **Protect user data.** Never put Supabase secret or service_role credentials in browser code, VITE variables, or source control.
5. **Enforce authorization at the backend/database boundary.** Frontend validation and route guards are not security boundaries.
6. **Make product behavior explicit.** Stock and spending rules, measurement dimensions, and transaction safeguards must have clear acceptance criteria.
7. **Separate facts from proposals.** Mark each item as implemented, accepted, under research, proposed, or deferred.
8. **Keep work incremental.** Plan one meaningful outcome at a time, verify it, and record the evidence.

## 6. Open product and architecture questions

These are questions to research, not decisions already made:

- What should the long-term relationship between the offline Android app and online Web app be?
- Should accounts and data ever be shared across platforms? If yes, what is the migration and conflict-resolution approach for existing local Android data?
- The one-user inventory data model (profiles, products, activities), atomic PostgreSQL stock/spending operations, and Supabase Auth/RLS boundary are implemented; their correctness, security, and edge cases remain **Verification pending** through the [V1 Verification & Validation Lifecycle](../quality/verification/README.md).
- What backup, export, recovery, and account-deletion behavior should exist on Web?
- Which Android follow-up Issues are correctness fixes versus optional enhancements, and what should be prioritized next?

Do not turn these questions into implementation tasks until research produces a recommendation and the product owner accepts the decision.

## 7. How GitHub should be used for this product

### Product HQ Project

Use the [IntiVentory Product HQ](https://github.com/users/BoyidapuMaheshBabu/projects/4) as the cross-repository work-tracking and planning dashboard.

Recommended use:
- Track work from both repositories in one Project.
- Keep actionable work as Issues in the repository responsible for implementation.
- Link Pull Requests to their Issues; use closing keywords such as Closes #123 when the PR completes the work.
- Use the Project to manage status, priority, platform, work type, and target timing.
- Create separate saved views for the master backlog, active development, roadmap, bugs/corrections, and documentation when useful.
- Add only relevant active or future work to the board. Do not import every completed historical Issue merely to make the board look full.

### Where different information belongs

| Information | Recommended home |
|---|---|
| Product overview for visitors | Each repository's README |
| Cross-platform product baseline | This document, with a link from Product HQ |
| Web product requirements and accepted behavior | [PRD.md](PRD.md) |
| Concise design-tool context and brand/platform constraints | [PRODUCT.md](../../PRODUCT.md) |
| Android requirements and accepted behavior | Android [PRD](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android/blob/main/docs/PRD.md) |
| Android delivery status and phase history | Android [ROADMAP](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android/blob/main/docs/ROADMAP.md) and [PROGRESS](https://github.com/BoyidapuMaheshBabu/IntiVentory-Android/blob/main/docs/PROGRESS.md) |
| Technical implementation details | The relevant repository's docs directory |
| Actionable work and defects | GitHub Issues in the relevant repository |
| Code changes and review | Branches and Pull Requests |
| Cross-repository priorities and status | Product HQ Project |

## 8. Baseline maintenance

Update this document when:
- A meaningful capability is completed or removed.
- A platform architecture or product constraint is accepted or changed. Keep Web requirements synchronized with [PRD.md](PRD.md).
- A cross-platform integration decision is made.
- An important issue or milestone changes the understanding of the product.

Record the date and evidence for significant changes. This document is a concise navigation and context layer; it does not replace detailed platform documentation or Git history.

---

**IntiVentory:** One product direction, two distinct applications, and one coordinated product workspace.
