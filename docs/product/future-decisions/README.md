# Deferred Product Candidates

**Document type:** Product candidate register  
**Scope:** IntiVentory Web  
**Authority for approved behavior:** [Web PRD](../PRD.md)  
**Last reviewed:** 2026-12-26

## Purpose

This register records product ideas that are not part of the approved Web V1 requirements. It is a parking and decision-tracking area, **not** a second PRD, delivery roadmap, or prioritized implementation backlog.

The candidates are unversioned. A label such as V1.1 or V2 is not a delivery commitment and is not used to organize this register. Add a proposed release target only after the owner explicitly makes that planning decision.

## Candidate lifecycle

| Status | Meaning |
|---|---|
| **Proposed** | An idea recorded for evaluation; no decision to defer or build it has been made. |
| **Deferred** | Intentionally excluded from the current approved scope; reconsider only when its trigger occurs. |
| **Promoted** | The owner approved the capability; its requirements now belong in the PRD. |
| **Rejected** | The owner decided not to pursue it; retain the rationale for history. |

### Promotion rule

A candidate becomes an approved requirement only after explicit owner approval.

1. Reconsider the user problem, evidence, scope, dependencies, risks, and cost.
2. Record the owner's decision and date.
3. If approved, add the accepted behavior to the [PRD](../PRD.md) first.
4. Create or update a GitHub Issue for the actionable implementation work and link it to the PRD.
5. Update only the affected architecture, API, design, security, and test documentation.
6. Mark the candidate **Promoted** and link to the approved PRD section and Issue. Do not keep a second copy of the requirement here.

For a rejected candidate, retain the decision and reason. Do not delete its history merely because it is no longer active.

## Candidate register

| ID | Candidate | Status | Reconsider when |
|---|---|---|---|
| [FC-001](#fc-001-low-stock-alerts) | Low-stock alerts | Deferred | Intended users identify a concrete replenishment problem that a simple stock view does not solve. |
| [FC-002](#fc-002-product-suggestions) | Product suggestions | Deferred | Product-entry feedback shows that direct creation is too slow or error-prone. |
| [FC-003](#fc-003-transaction-correction-and-backdated-entries) | Transaction correction and backdated entries | Deferred | Users need a safe way to correct mistakes in recorded activity. |
| [FC-004](#fc-004-product-editing-and-measurement-changes) | Product editing and measurement changes | Deferred | Users need to correct product details after creation, especially after stock activity exists. |
| [FC-005](#fc-005-product-details-refinements) | Product details refinements | Deferred | User feedback identifies a concrete information or recovery need not met by the V1 detail view. |
| [FC-006](#fc-006-barcode-scanning-and-external-product-lookup) | Barcode scanning and external product lookup | Deferred | Manual product entry is shown to be a meaningful problem and a reliable provider/device path is available. |
| [FC-007](#fc-007-detailed-spending-analytics) | Detailed spending analytics | Deferred | The Home monthly total is insufficient for a demonstrated spending-insight need. |
| [FC-008](#fc-008-catalogue-and-product-search) | Catalogue and product search | Deferred | Real inventory size or user feedback demonstrates a need for faster discovery. |
| [FC-009](#fc-009-user-data-lifecycle) | User data lifecycle | Deferred | Before wider/public production use, define the required export, backup, account deletion, retention, and support behavior. |
| [FC-010](#fc-010-broader-notifications) | Broader notifications | Deferred | An approved user need shows that in-app information is insufficient and a channel/cost/permission model is justified. |
| [FC-011](#fc-011-localization) | Interface localization | Deferred | Intended users need translated interface labels and messages. |

**Decision baseline:** These candidates were excluded from the focused Web V1 scope on 2026-12-16. None has an approved future release, delivery date, or implementation commitment. A candidate's presence here does not authorize implementation.

## Candidate details

### FC-001: Low-stock alerts

- **Problem:** Users may want to know when a household product is running low and needs replenishment.
- **Deferred because:** Threshold rules, default behavior, low-stock versus out-of-stock states, and notification channels have not been decided. Alerts are not required for the core V1 inventory loop.
- **Revisit trigger:** A concrete replenishment need is confirmed by intended-user feedback.
- **Possible scope to evaluate:** Per-product threshold, in-app indicator, and whether any external notification is necessary.

### FC-002: Product suggestions

- **Problem:** A curated starting list might reduce the effort of creating common household products.
- **Deferred because:** V1 supports direct product creation; a useful catalogue would require decisions about regional relevance, ownership, maintenance, and whether suggestions add enough value.
- **Revisit trigger:** Feedback shows a repeated product-entry problem.
- **Boundary:** Suggestions must remain optional. Users must always be able to create a custom product without a catalogue.

### FC-003: Transaction correction and backdated entries

- **Problem:** Users may need to correct an incorrectly recorded Purchase/Add or Consume activity.
- **Deferred because:** Editing, deleting, or backdating ledger entries can affect stock, spending, auditability, and historical consistency. A safe correction model must be designed before adding user-facing actions.
- **Revisit trigger:** Actual user feedback demonstrates a correction need and a traceable correction model can be defined.
- **Historical note:** A seven-calendar-day edit/backdating window and a 30-minute deletion window appeared in an earlier proposal. Those rules were deferred during the 2026-12-16 V1 scope reset; they are not approved behavior.

### FC-004: Product editing and measurement changes

- **Problem:** Users may need to correct a product name or other details after creation.
- **Deferred because:** Editable fields and safe measurement-dimension changes are not defined. Changing a dimension after transactions exist could invalidate the meaning of stock and history.
- **Revisit trigger:** Users identify a real correction need.
- **Boundary:** Any proposal must define how existing stock and activity history remain consistent.

### FC-005: Product details refinements

- **Problem:** Users may need additional product metadata or recovery actions beyond the V1 detail view.
- **Deferred because:** The V1 detail view already provides product identity, category, measurement, current stock, purchase spending, and chronological activity. Additional fields and refinements need evidence of user value.
- **Revisit trigger:** Usability feedback identifies a specific missing detail or action.

### FC-006: Barcode scanning and external product lookup

- **Problem:** Scanning a barcode may make product entry faster than typing details.
- **Deferred because:** Browser/device camera support, barcode coverage for household products in India, provider terms, attribution, quotas, rate limits, data quality, and fallback behavior require research.
- **Revisit trigger:** Manual entry is shown to be a meaningful friction point and a trustworthy technical/provider option is available.
- **Boundary:** Custom product creation must remain available without a scanner or external service. Returned data must be treated as an untrusted suggestion and reviewed before saving.
- **Related technical notes:** [API and integration contracts](../../api/contracts.md).

### FC-007: Detailed spending analytics

- **Problem:** Users may want to understand purchase-spending trends and distribution beyond the V1 Home total.
- **Deferred because:** V1 needs only one current-calendar-month purchase-spending summary. A detailed view introduces date-range, grouping, ranking, and presentation decisions.
- **Revisit trigger:** Users demonstrate that the Home total is insufficient for a real decision.
- **Supporting concept:** [Detailed spending analytics](spending-analytics.md).
- **Boundary:** All spending must continue to derive from inventory Purchase/Add records; this is not a general finance feature.

### FC-008: Catalogue and product search

- **Problem:** Finding a product may become difficult as an inventory grows.
- **Deferred because:** V1 category and Active/Archived views are sufficient for the initial scope; broader search/catalogue complexity should be justified by actual usage.
- **Revisit trigger:** Inventory size or user feedback demonstrates a discovery problem.
- **Boundary:** Active/Archived filtering in V1 is not a full-text product-search capability.

### FC-009: User data lifecycle

- **Problem:** Users need to understand how their data can be exported, backed up, retained, and deleted, and how account-related support works.
- **Deferred because:** These lifecycle rules are not part of the core inventory workflow and need a deliberate operational, security, and product decision before wider/public production use.
- **Revisit trigger:** Before inviting broader real-world use, or earlier if a concrete user or platform requirement appears.
- **Boundary:** Self-service password reset/recovery already exists; this candidate covers support and data-lifecycle behavior beyond that flow.

### FC-010: Broader notifications

- **Problem:** Users may want reminders or updates outside the application.
- **Deferred because:** Push, email, browser, and operating-system notifications add provider, cost, permission, privacy, and preference decisions.
- **Revisit trigger:** A specific user need cannot be met adequately in the app.
- **Boundary:** Do not add notification channels without an approved purpose and cost/permission model.

### FC-011: Interface localization

- **Problem:** Users may prefer interface labels and messages in Telugu, Hindi, or other languages.
- **Deferred because:** V1 does not require a translated interface; language coverage and translation maintenance need a clear user need.
- **Revisit trigger:** Intended-user feedback demonstrates a need for another interface language.
- **Boundary:** Interface localization is separate from saved product names. Changing interface language must not translate or rewrite user-entered names.

## Maintenance rules

- Keep approved product behavior only in the [PRD](../PRD.md).
- Keep this register limited to ideas that are not approved requirements.
- Keep detailed research here only when it is substantial enough to justify a supporting document.
- Do not organize candidates into V1.1, V2, or Later files. Use an optional proposed milestone only after the owner explicitly commits to one.
- Do not record implementation or verification status here; those belong in the product's implementation and V&V records.
- Review candidates when a revisit trigger occurs or at a meaningful product/release review—not just to keep the list active.
