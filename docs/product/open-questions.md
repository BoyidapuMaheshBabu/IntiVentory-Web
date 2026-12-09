# IntiVentory Web — Open Product & Technical Questions

**Updated:** 2026-12-09  
**Purpose:** A working register of unresolved product details and technical questions for IntiVentory Web Version 1.  
**Authority:** The [Web PRD](PRD.md) is the single source of truth for accepted product behavior. This register tracks unanswered details only.

> Decisions explicitly recorded in the PRD are not open questions. Do not reopen them or silently change them during implementation.

## Decision review: priority and recommendations (not owner approvals)

This review separates decisions that protect data correctness from UI details and optional scope. The recommendations below are advisory; only an explicit owner decision changes the PRD.

| Priority | Questions | Evaluation |
|---|---|---|
| **Resolve before inventory data/stock implementation** | 4, 5, 7, 8, 9, 10, 12, 14 | These affect data integrity, validation, database constraints, transaction rules, or calculations. Do not let implementation agents invent them mid-build. |
| **Resolve before the relevant UI phase** | 1, 6, 13, 15 | These affect discoverability, accessibility, category presentation, empty/error recovery, and the stock-alert experience. They can be decided alongside the relevant Penpot screen review. |
| **Prepare before the product-entry/catalogue phase** | 3, 11 | The custom product-details path must work independently. Curated suggestions and barcode lookup can be delivered after the basic product form; neither may block custom product creation. |
| **Keep narrow in the first inventory release; consider later** | 2 | Keep the current-month purchase-spending summary on Home. Defer a feature-rich Spending page (custom ranges, multiple charts, distribution, and product rankings) until the inventory workflows are reliable and there is a clear user need. |

### Product-scope assessment

- **Core V1 value:** create physical household products, see current stock, add/purchase stock, consume stock, inspect product activity, and understand a simple purchase-spending summary.
- **Keep in V1 direction:** the four fixed categories, empty inventory with selectable suggestions, custom product creation, per-product low-stock thresholds, and the optional barcode lookup path already recorded in the PRD.
- **Do not add to this product:** bill/utilities tracking, income or budgets, general expense entry, household sharing, multiple inventories, or Android–Web synchronization.
- **Potentially later:** advanced spending analytics, a comprehensive product catalogue, product search for large inventories, and richer notification channels. These should not delay the core inventory loop.
- **Before public production use:** separately define backup/export, account deletion, and recovery expectations. They are important lifecycle responsibilities, but they do not need to expand the first inventory workflow implementation.

### Recommended decisions to discuss

1. Prefer an accessible click/tap action to open product details, rather than requiring long-press on Web.
2. Use a 40-user-perceived-character product-name limit with Unicode-aware validation so multilingual product names are supported from the first database version.
3. Preserve the measurement-dimension lock after the first stock transaction; allow changes before any transaction exists.
4. Prefer trimmed, case-insensitive product-name uniqueness within a category. Archived products with history should continue reserving their names so restoring one cannot create a duplicate. Verify existing Android behavior before finalizing parity.
5. Prefer a single canonical quantity representation and paise-safe INR storage; verify the Android implementation before setting Web precision and rounding.
6. Design Add/Consume operations as atomic backend transactions. The stock balance must not become negative and ledger changes must not partially apply.
7. Keep the detailed Spending page out of the first implementation sequence. The Home month-to-date total is sufficient for the initial inventory experience; revisit charts after core usage is proven.

These are recommendations for owner review, not accepted requirements. The relevant open questions remain open until the owner decides.

## A. Remaining product and design decisions

### 1. Product-details interaction on Web
Android opens product details/history through a long-press. Which discoverable, accessible Web interaction should open the product details view on desktop and touch devices?

**Status:** Open design decision. A row/card selection is one possible approach, not an approved interaction.

### 2. Purchase-spending dashboard scope
The confirmed baseline is purchase spending from inventory Add/Purchase records. Which additional charts, breakdowns, date-range controls, or product-spending rankings belong in V1?

**Status:** Open. Do not add income, bills, utilities, recharges, subscriptions, or service-only expense tracking.

### 3. Curated product-suggestion list
Which exact commonly used products and regionally appropriate product names should appear in the suggestion catalogue under each of the four fixed categories?

**Status:** Content decision open. The catalogue approach itself is decided: suggestions are shown during product creation, the inventory starts empty, and only products explicitly selected by the user are created.

### 4. Product-name validation — resolved
- Maximum length: 40 user-perceived characters, counted as Unicode grapheme clusters.
- Support Unicode product names from the first database version; do not restrict saved product names to the current app-interface language.
- Trim leading/trailing whitespace and normalize repeated whitespace.
- Apply equivalent validation in the frontend and backend.
- Keep app-interface translations separate from saved product names; changing the interface language must not automatically translate or rewrite product names.

**Implementation verification required (not an open product decision):** The owner-confirmed behavior is settled, but the Unicode comparison implementation is not yet verified. Before creating the Supabase/PostgreSQL constraint, validate the canonicalization/case-folding strategy, database collation behavior, and category-scoped uniqueness across active and archived rows. Do not rely on frontend checks or assume `toLowerCase()` / `lower()` alone provides the required Unicode semantics. Follow the implementation warning in the [PRD](PRD.md); raise a technical review item if the proposed database behavior changes the confirmed equivalence rules.

**Status:** Owner-confirmed 2026-12-09. Recorded in the authoritative PRD. Case-insensitive uniqueness and archived-name reservation remain open under Question 14.

### 5. Measurement-dimension lock after transactions
Android allows the measurement dimension to be changed while a product has no transaction history, then locks that dimension once a transaction exists. Should Web V1 preserve this safeguard?

**Status:** Open parity decision. This is separate from editing transaction records.

### 6. Category icon artwork
The product decision is set: each of the four fixed categories has one application-provided SVG icon; users cannot customize them, and individual products have no icons or emojis.

**Status:** Product behavior decided. Exact SVG artwork, visual weight, and placement remain for design review.

### 15. Low-stock alert setup and presentation
The threshold is configured by the user per product, uses that product's measurement dimension/unit, and can be changed later. A product is low-stock when current stock is less than or equal to its configured threshold. No universal value is prefilled or inferred from household size.

**Confirmed UI behavior:** The Stock alert control appears in both product creation and edit forms. It is ON by default for a newly created product. When ON, show a threshold quantity control below it with both a range/slider and direct numeric entry. Adapt the slider range to the product's unit and quantity scale rather than using one fixed range. The user can switch it OFF. On edit, show the saved enabled/disabled state and threshold.

Still decide:
- Must the user enter a threshold to save a product, or may the field be skipped?
- Should the low-stock state be shown only within the app (for example, on product/category views), or should browser/device notifications also be considered?
- How should a newly created product with zero stock be described: low stock, out of stock, or a separate initial state?
- What visual treatment and recovery/action should accompany the alert?

**Status:** Default-ON behavior and the threshold-control interaction are owner-confirmed and recorded in the PRD. Threshold required/optional behavior, alert delivery, zero-stock classification, and final visual treatment remain open.

## B. Technical questions to settle during design

### 7. Transaction-date timezone
The confirmed date-entry rule allows today and the previous six calendar dates, with no future dates. Which timezone defines "today" and the seven-calendar-date window? The frontend and backend must use the same rule.

**Status:** Open technical decision.

### 8. Transaction timestamps
How should the selectable transaction date, time of activity, and immutable original creation timestamp be stored and displayed? Keep the transaction's historical date distinct from its original creation time.

**Status:** Open technical design.

### 9. Quantity precision and base-unit representation
The confirmed measurement dimensions are Mass (g/kg), Liquid (ml/L), and generic Units (whole-number counts). Android stores Mass in integer grams, Liquid in integer millilitres, and Units as integer counts; kg/L inputs allow up to three decimal places.

Should Web use the same precision and base-unit approach? What display and rounding rules should apply?

**Status:** Open technical decision.

### 10. Currency precision and storage
Android stores INR amounts to two decimal places (paise). Should Web preserve the same currency precision and calculation approach? The display and rounding rules must avoid floating-point errors.

**Status:** Open technical decision.

### 11. Barcode scanning and product lookup
The integration direction is decided: use browser-based barcode decoding and integrate an external product-data API, even if the provider imposes a small free usage quota. The proposed implementation uses ZXing for browser scanning and the Open Food Facts product-data ecosystem's universal barcode lookup (product_type=all).

Still verify:
- Camera permission and browser/device compatibility.
- Required barcode formats and real-world scan reliability.
- Product-data coverage for Indian household products, especially cleaning and personal-care products.
- Provider terms, identification requirements, rate limits, and free-tier conditions at implementation time.
- Which returned fields are useful and safe to prefill.
- Duplicate barcode/product handling and fallback behavior.

**Status:** Integration intent accepted; implementation and provider coverage remain unverified. Do not make barcode lookup mandatory for product creation.

### 12. Concurrent stock operations
How should the backend handle simultaneous Add/Consume/edit operations against the same product so stock cannot become negative and no purchase or consumption is lost?

**Status:** Technical architecture decision. Atomic backend validation is required.

### 13. Loading, empty, and error states
What should users see when a category has no products, a product has no activity, a request is loading, the barcode is not found, a camera permission is denied, or an API request fails or is rate-limited?

**Status:** Open UX and implementation detail. The Add product details path must remain available as a fallback.

### 14. Product-name comparison and archived names — resolved
- Product-name uniqueness is category-scoped and Unicode-aware, with case-insensitive comparison. Names such as `Dove`, `DOVE`, and `dove` are duplicates within the same category.
- Trim leading/trailing whitespace and collapse repeated whitespace before comparison.
- Archived products continue reserving their names; a second product cannot reuse the name while the original is archived.
- Archiving preserves the product identity, current stock, and complete Add/Purchase and Consume history. Restoring the product later (including after a month or longer) reactivates the same product and retains its existing history; it does not create a fresh record.
- Enforce uniqueness at the backend/data boundary as well as in the UI.

**Status:** Owner-confirmed 2026-12-09. Recorded in the authoritative PRD.

## C. Confirmed product decisions — not open questions

- One email-authenticated account owns exactly one independent personal inventory. Separate accounts own separate inventories; no household invitations, member roles, shared access, or multiple inventories per account.
- IntiVentory tracks physical household products and replenishable essentials only.
- Bills, utilities, electricity, water, gas, Wi-Fi/internet, mobile recharges, rent, subscriptions, service-only charges, and long-term assets such as furniture/appliances are outside V1.
- The four fixed V1 categories are Food & Kitchen, Home Care & Cleaning, Personal Care & Cosmetics, and Others. Others is only for physical household products that do not fit the first three categories.
- Each fixed category has an application-provided SVG icon. Users cannot select or customize category icons. Individual products do not have emojis, decorative symbols, or user-assigned icons.
- The personal inventory begins empty. A curated common-product catalogue is shown as suggestions during product creation; selecting a suggestion creates only that one product. The catalogue never bulk-populates the user's inventory.
- Product creation has two user-facing paths: **Scan barcode** and **Add product details**. Do not label the second path "Manual typing" or "Manual entry."
- Barcode decoding is a local camera workflow; external API lookup is a separate optional step. The user reviews returned information before saving. Scanning or lookup never records stock, a purchase, or a purchase amount. Unreadable, unknown, unavailable, or rate-limited lookups fall back to Add product details.
- The barcode/API integration direction is accepted as a technical capability even when the free provider quota is limited. Do not promise comprehensive barcode coverage.
- There is no separate Product Type field.
- V1 has exactly three measurement dimensions: Mass (g/kg), Liquid (ml/L), and generic Units (whole-number count). Do not add item-specific count labels such as bottles, bars, or packets.
- Product names must be unique within the same category using Unicode-aware, case-insensitive comparison after trimming leading/trailing whitespace and collapsing repeated whitespace. Archived products continue reserving their names.
- Product names support Unicode text from the first database version, independent of the current app-interface language. Maximum length is 40 user-perceived characters (Unicode grapheme clusters); trim leading/trailing whitespace and normalize repeated whitespace, with equivalent frontend/backend validation. Interface translations remain separate from saved product names.
- Low-stock thresholds are user-defined separately for each product, configured during product creation, editable later, and measured in that product's supported dimension/unit. No universal numeric value is prefilled. Current stock at or below the threshold is the low-stock state; whether the field may be skipped and how alerts are delivered remain open.
- Each product has one combined current-stock balance; each Add/Purchase and Consume operation remains a distinct activity record.
- Every Add/Purchase increases existing stock and records quantity, amount, and date/time separately. An amount of ₹0 is valid for a free item.
- Consume decreases stock and must be rejected when the requested quantity exceeds available stock.
- Spending is derived only from inventory Purchase/Add amounts. Consume does not add spending. There is no separate expense-only record for bills or services.
- Products can be archived and restored without losing product identity, stock, or Add/Purchase and Consume history. Archived products reserve their names within their category. Permanent product deletion is allowed only when no Purchase/Add or Consume transaction exists.
- Transaction date entry defaults to today and allows today or the previous six calendar dates; future dates are rejected.
- Existing transactions are editable only while their current transaction date is in that seven-calendar-date window. Older transactions are read-only; changing an old record's date cannot make it editable again.
- A transaction may be deleted only within 30 minutes of its immutable original creation time. This is independent of the seven-day date/editing window.
- Backend enforcement is required for date-window, edit, deletion, ownership, and stock-integrity rules.

## Updating this register

When an owner decision closes an open item:
1. Update the authoritative [Web PRD](PRD.md).
2. Remove the resolved item from the open sections or mark it resolved with a PRD link.
3. Keep design proposals and technical implementation choices distinct from accepted product behavior.
4. Keep [PRODUCT.md](../../PRODUCT.md), design references, API notes, and agent instructions aligned with the PRD.
