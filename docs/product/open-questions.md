# IntiVentory Web — Open Product & Technical Questions

**Updated:** 2026-12-09  
**Purpose:** A working register of unresolved product details and technical questions for IntiVentory Web Version 1.  
**Authority:** The [Web PRD](PRD.md) is the single source of truth for accepted product behavior. This register tracks unanswered details only.

> Decisions explicitly recorded in the PRD are not open questions. Do not reopen them or silently change them during implementation.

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

### 4. Product-name validation parity
Android limits product names to 40 characters. Should Web V1 use the same maximum length and whitespace validation?

**Status:** Open parity decision.

### 5. Measurement-dimension lock after transactions
Android allows the measurement dimension to be changed while a product has no transaction history, then locks that dimension once a transaction exists. Should Web V1 preserve this safeguard?

**Status:** Open parity decision. This is separate from editing transaction records.

### 6. Category icon artwork
The product decision is set: each of the four fixed categories has one application-provided SVG icon; users cannot customize them, and individual products have no icons or emojis.

**Status:** Product behavior decided. Exact SVG artwork, visual weight, and placement remain for design review.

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

### 14. Product-name comparison and archived names
The owner confirmed that product names must be unique within the same category. Define case/whitespace normalization and whether an archived product continues to reserve its name.

**Status:** Open technical/detail decision.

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
- Product names must be unique within the same category of a user's personal inventory; name normalization and archived-name reservation remain to be settled.
- Low-stock thresholds are user-defined separately for each product and use that product's measurement dimension.
- Each product has one combined current-stock balance; each Add/Purchase and Consume operation remains a distinct activity record.
- Every Add/Purchase increases existing stock and records quantity, amount, and date/time separately. An amount of ₹0 is valid for a free item.
- Consume decreases stock and must be rejected when the requested quantity exceeds available stock.
- Spending is derived only from inventory Purchase/Add amounts. Consume does not add spending. There is no separate expense-only record for bills or services.
- Products can be archived and restored without losing stock or transaction history. Permanent product deletion is allowed only when no Purchase/Add or Consume transaction exists.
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
