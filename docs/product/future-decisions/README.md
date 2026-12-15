# IntiVentory Web — Future-Version Decisions

**Reviewed:** 2026-12-16  
**Authority:** [V1 PRD](../PRD.md)  
**Status:** Deferred candidates; none of these entries is an approved delivery commitment.

## Purpose

This folder preserves product ideas and previously raised questions that are not needed to establish the first IntiVentory Web release.

The owner has chosen to build a focused V1 first. These items must not block V1 planning, be added to V1 branches, or become implementation requirements merely because they are documented here.

The target version labels below are provisional. They indicate when an item could be reconsidered, not when it will be delivered.

## Version buckets

| File | Revisit when |
|---|---|
| [V1.1 candidates](v1.1.md) | The core V1 inventory workflow is implemented and reviewed; small usability and correction improvements can then be evaluated |
| [V2 candidates](v2.md) | V1 is stable and there is evidence that broader discovery, scanning, or analytics would provide value |
| [Later / production-readiness](later.md) | The product approaches wider/public use or the owner identifies a need |

## Promotion rule

A deferred item becomes part of a release only after the owner explicitly approves it.

When promoting an item:
1. Re-evaluate whether it solves a real user problem.
2. Confirm the intended version and scope.
3. Update the [authoritative PRD](../PRD.md) with the approved behavior.
4. Update relevant design, API, architecture, and test documents.
5. Remove or mark the backlog item as promoted.

Do not maintain a second set of accepted product requirements in this folder. The PRD always remains authoritative.

## V1 simplification boundary

The following are intentionally excluded from the initial V1 implementation:

- Curated product suggestions.
- Barcode scanning and external product lookup.
- Low-stock threshold controls and notifications.
- User-facing transaction correction and backdated-entry rules.
- Dedicated Spending analytics and custom reporting.
- Other optional catalogue, search, and notification enhancements.

Core V1 stock correctness, account isolation, data validation, and safe arithmetic are not deferred.