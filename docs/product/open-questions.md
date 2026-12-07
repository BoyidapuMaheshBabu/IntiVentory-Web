# IntiVentory Web — Open Product & Technical Questions

**Created:** 2026-12-07  
**Purpose:** A single working register of unresolved product decisions and technical questions for IntiVentory Web Version 1.  
**Authority:** The [Web PRD](PRD.md) remains the authoritative record of approved product behaviour. This file tracks what still needs an answer; it does not approve new features or change the PRD by itself.

> Do not silently decide these items during implementation. Ask the product owner when a product decision is required. Technical implementation choices should be proposed with their trade-offs before they are locked in.

## A. Product decisions awaiting owner input

### 1. Category customization
The Web MVP currently defines four categories: Food & Kitchen, Home Care & Cleaning, Personal Care & Cosmetics, and Others. Should these remain fixed in V1, or may users create, rename, or delete categories?

**Status:** Open.

### 2. Low-stock behaviour
How should low stock be defined for each product? Should the user set a threshold per product, or should V1 use another rule? Mass, Liquid, and Units may need different threshold handling.

**Status:** Open. Do not assume one universal threshold.

### 3. Service-only entries in Others
How should an entry such as personal Wi-Fi be handled when it has a recurring cost but no physical quantity or stock?

Should this remain outside the V1 inventory workflow, or does V1 need a specific way to record it?

**Status:** Open. The Others category is a catch-all category; it does not by itself define service-expense behaviour.

### 4. Product-details interaction on Web
Android opens product details/history through a long-press. Which Web interaction should open the product details view on desktop and touch devices (for example, selecting the product row/card)?

**Status:** Open design decision. The Web interaction must be discoverable and accessible; Android's long-press does not have to be copied.

### 5. Web spending dashboard scope
The confirmed baseline is current-calendar-month purchase spending through the current date. Which additional Web dashboard elements, charts, breakdowns, or date-range controls—if any—belong in V1?

**Status:** Open. The existing Android spending-insights behaviour is a reference, not automatic approval for every Web dashboard element.

## B. Android-to-Web Version 1 parity checks

These are behaviours found in the Android PRD that have not yet been explicitly confirmed for the Web PRD. They are listed so V1 does not accidentally diverge from Android without an owner decision.

### 6. Starter product catalogue
Android seeds a starter set of products in its three categories when the local database is first created. Should Web V1 seed an equivalent starter catalogue, or should users begin with empty categories and add products themselves?

**Status:** Open parity decision.

### 7. Product-name validation
Android limits product names to 40 characters. Should Web V1 keep the same maximum length and whitespace validation?

**Status:** Open parity decision.

### 8. Measurement-dimension lock after transactions
Android allows the measurement dimension to be changed while a product has no transaction history, then locks that dimension permanently once any transaction has been recorded. Should Web V1 preserve this safeguard?

**Status:** Open parity decision. This is separate from editing transaction records.

## C. Technical questions to settle during design

### 9. Transaction-date timezone
The confirmed V1 rule allows today and the previous six calendar dates, with no future dates. Which timezone defines "today" and the seven-calendar-date window? The same boundary must be used by frontend and backend.

**Status:** Open technical decision. Do not assume the browser timezone without agreeing on the rule.

### 10. Transaction timestamps
The transaction date is user-selectable within the approved window. How should the transaction time and immutable creation timestamp be captured, stored, and displayed? Keep the transaction's historical date distinct from its original creation time.

**Status:** Open technical design.

### 11. Quantity precision and base-unit representation
The confirmed measurement dimensions are Mass (g/kg), Liquid (ml/L), and generic Units (whole-number counts). The Android implementation stores Mass in integer grams, Liquid in integer millilitres, and Units as integer counts; kg/L inputs allow up to three decimal places.

Should Web use the same precision and base-unit approach? What display and rounding rules should apply?

**Status:** Open technical design. The three measurement dimensions and available entry units are already confirmed; do not expand the unit catalogue without approval.

### 12. Currency precision and storage
Android stores INR amounts to two decimal places (paise). Should Web preserve the same currency precision and calculation approach? The display and rounding rules must avoid floating-point errors.

**Status:** Open technical design.

### 13. Concurrent stock operations
How should the backend handle simultaneous Add/Consume/edit operations against the same product so stock cannot become negative and no purchase or consumption is lost?

**Status:** Technical architecture decision. Atomic backend validation is required; the exact database strategy is not yet designed.

### 14. Loading, empty, and error states
What should users see when a category has no products, a product has no activity, data is loading, or a request fails? What recovery or retry actions should be available?

**Status:** Open UX and implementation detail.


### 15. Product-name comparison and archived names
The product owner confirmed that product names must be unique within the same category. During detailed technical design, define how names are compared (including case and whitespace normalization) and whether an archived product continues to reserve its name in that category.

**Status:** Technical detail to settle before implementation. Do not silently choose the comparison or archived-name behavior.

## D. Already-confirmed decisions — not open questions

These decisions are recorded in the Web PRD and must not be reopened as unanswered items:

- One email-authenticated account owns one independent personal inventory.
- Web categories are Food & Kitchen, Home Care & Cleaning, Personal Care & Cosmetics, and Others. Others is a flexible catch-all, not a business mode.
- There is no separate Product Type field.
- V1 has exactly three measurement dimensions: Mass (g/kg), Liquid (ml/L), and generic Units (whole-number count). Do not add item-specific labels such as bottles, bars, or packets.
- Product names must be unique within the same category of a user's personal inventory; the rule is category-scoped rather than global across categories. Name-comparison normalization and archived-name reservation remain technical details to settle.
- Each product has a combined current-stock balance; each Add/Purchase and Consume operation remains a distinct activity record.
- Products can be Archive/Hidden without losing stock, Purchase/Add history, Consume history, or derived spending; archived products can be Restored with their prior data intact.
- Permanent product deletion is allowed only when the product has zero Purchase/Add and zero Consume transactions. Show the permanent-delete option only when the product has no transaction history; products with even one transaction can be archived/restored but not permanently deleted.
- Show a transaction's Delete option only during the first 30 minutes after its immutable original creation time; hide the option after expiry. The backend must still reject expired deletion requests.
- Each Add/Purchase operation increases the existing available-stock balance; it never replaces prior stock (for example, 2 kg + 1 kg = 3 kg).
- A Consume request greater than the available stock is rejected, an insufficient-stock alert is shown, and the stock remains unchanged.
- Product details show Purchase/Add and Consume records together in chronological order. Compact activity filters were only an example, not an approved UI requirement.
- Spending totals include Purchase/Add amounts only; Consume does not add spending.
- New Purchase/Add and Consume records default to today. Users may select today or the previous six calendar dates; future dates are rejected.
- Existing transactions are editable only while their current transaction date is within that seven-calendar-date window. Older transactions are read-only; changing an old record's date cannot make it editable again.
- A transaction may be deleted only within 30 minutes of its immutable original creation time. This is independent of the seven-day date/editing window.
- Edits that would make derived stock negative must be rejected atomically.
- The backend—not only frontend controls—must enforce date-window, edit, deletion, and stock-integrity rules.

## Updating this register

When the owner answers a question:

1. Record the approved behaviour in the authoritative [Web PRD](PRD.md).
2. Remove it from the open section here or mark it **Resolved** with a link to the PRD change.
3. Keep examples and design suggestions separate from approved requirements.
4. Keep Kilo Code and supporting documentation aligned with the PRD.

