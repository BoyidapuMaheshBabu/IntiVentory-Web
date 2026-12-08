# IntiVentory Web — Product Requirements Document

**Product:** IntiVentory Web  
**Document:** Product Requirements Document (PRD)  
**Owner:** Mahesh  
**Baseline recorded:** 2026-12-06  
**Status:** Owner-described product baseline; Web-specific interaction and technical details remain subject to review  
**Authority:** This is the single authoritative product-requirements document for IntiVentory Web.

> This PRD records the product purpose and behaviour explained by the product owner. It does not claim that the described inventory workflows are already implemented in the Web application. Items marked **Open** must not be silently decided by an implementation agent.

---

## 1. Product overview

IntiVentory Web is a personal inventory and spending-tracking application. Its initial focus is helping a person manage the items they keep at home, understand how much stock is available, record purchases and consumption, and see how much they spend over time.

The product addresses two everyday problems:

1. A person may not remember how much of an item is currently available at home.
2. Household items are purchased on different days across a week or month. It is difficult to total and understand that spending when records are scattered across paper notebooks or spreadsheets that are inconvenient to maintain and use.

IntiVentory brings those records into one simple application. Inventory tracking is the central capability; purchase spending is connected to the inventory activity.

The native Android application already implements the original inventory behaviour. Android is a product-behaviour reference for the Web edition, but the Web experience may adapt interactions where that makes the application easier to use. Such adaptations must preserve the approved product behaviour and be reviewed before implementation.

## 2. Product goals

The Web MVP should enable a user to:

- Maintain one personal inventory of products.
- Organize products using the four defined categories.
- Create products with a name and one of three quantity measurement dimensions—Mass, Liquid, or Count—within the selected category.
- Record each stock purchase separately, including its quantity, amount paid, and date/time.
- Record consumption of an existing product.
- See the combined current stock for each product.
- See an individual product's total purchase spending and a combined chronological activity history containing both purchases/additions and consumption.
- See the current month's purchase spending from the first day of the month through the current date.

The experience should be simple to understand and convenient to use. It should not require the user to maintain separate paper or spreadsheet records.

## 3. Account and inventory ownership

### 3.1 Account model

- A user registers and signs in using an email-based account.
- Each account owns exactly **one personal inventory**.
- Each separately registered account has its own independent inventory and data.
- An account does not create or switch between multiple inventories.

### 3.2 Collaboration boundary

The Web product is not being defined as a shared, multi-member household-management system.

The MVP does not include:
- Household invitations or member management.
- Shared inventory access between accounts.
- Owner/member roles or household membership permissions.
- Multiple inventories under one account.
- Inventory switching.

Do not introduce household, household-membership, or role tables to represent this product model. The underlying user owns their own inventory.

### 3.3 Android and Web boundary

IntiVentory Android and IntiVentory Web are separate application implementations. Android is the reference for existing product behaviour, not evidence that Android and Web share accounts or data. Account compatibility, synchronization, migration of local Android data, and cross-platform data ownership are not part of the currently defined Web MVP.

## 4. Product categories

The Web V1 uses exactly four predefined product categories. They are fixed for V1: users cannot create new categories, rename the predefined categories, or delete them:

| # | Category | Purpose |
|---|---|---|
| 1 | **Food & Kitchen** | Common food, grocery, and kitchen items |
| 2 | **Home Care & Cleaning** | Cleaning and home-care products |
| 3 | **Personal Care & Cosmetics** | Personal-care and cosmetic products |
| 4 | **Others** | A flexible catch-all for items that do not fit the first three categories |

The first three categories are already part of the Android product. The Web MVP adds **Others** so that users are not forced to classify every item into the first three categories.

**Others is simply the flexible fourth category.** It is not a separate business-management mode or a special inventory type. The user decides which category best fits an item.

The product owner mentioned personal items and personal Wi-Fi as examples while explaining the flexibility they want. The category decision alone does not define how a recurring service or an expense with no stock quantity should be recorded; that behaviour remains open (see Section 12).

**Confirmed V1 boundary:** Category customization is not supported. Keep these four categories fixed; do not add category create, rename, or delete workflows in V1.

## 5. Product creation

### 5.1 Entry point

In the Android reference behaviour, the user opens a category and uses a small **Add Product (+)** control at the top-right of the category screen.

The Web edition must provide a clear way to add a product from its category context. Whether the exact Android placement is retained on Web is a design decision.

### 5.2 Product information

The user creates a product by entering:

- Product name.
- Quantity measurement dimension and supported entry unit:
  - **Mass:** grams (g) or kilograms (kg).
  - **Liquid:** millilitres (ml) or litres (L).
  - **Count / Units:** a whole-number count of individual items. All countable products use the same generic **Units** measurement, regardless of what the item is (for example, 2 shampoo bottles, 3 soap bars, or 1 packet are recorded as 2, 3, or 1 Units). Do not introduce separate measurement labels such as bottles, bars, or packets in Version 1.

The product is created separately from a stock purchase. Creating a product establishes the item in the inventory; the user then uses the Add operation to record stock being purchased or added.

**Clarification:** There is no separate Product Type field. The owner's earlier use of “product type” referred to the product's measurement unit. Category and measurement unit are distinct concepts.

**Product-name uniqueness (confirmed 2026-12-07):** Product names must be unique within the same category of a user's personal inventory. Reject creation of a second product with a name that already exists in that category. The uniqueness rule is category-scoped, not global across all four categories. Enforce it at the backend/data boundary as well as in the user interface. The exact name-comparison normalization (for example, letter case and surrounding whitespace) and whether an archived product reserves its name must be settled in detailed technical design; do not silently assume either behavior.

**Confirmed measurement scope for the initial version:**

- Every product is measured using one of three dimensions: **Mass**, **Liquid**, or **Count**.
- Mass quantities can be entered in grams (g) or kilograms (kg).
- Liquid quantities can be entered in millilitres (ml) or litres (L).
- Count quantities use one generic **Units** measurement and whole-number quantities only. Product packaging or item nouns (bottle, bar, packet, piece, etc.) do not create separate measurement units in Version 1.
- The application must keep quantities within the correct dimension and calculate combined stock consistently when supported units are mixed (for example, grams with kilograms, or millilitres with litres).

The user wants this focused three-dimension scope for the initial version; do not expand it into a larger measurement catalogue without approval.

**Version 1 count boundary:** Use the generic label **Units** for every countable product. Users enter whole-number quantities; do not provide item-specific count labels (such as bottles, bars, or packets). Descriptive count labels are deferred as a possible later-version enhancement and are not part of Version 1.

**Still open:** Internal/base-unit representation, decimal precision, rounding, and how quantities should be formatted for display. These are technical/detail decisions and must not be silently assumed.

## 6. Product list and current stock

Within a category, the user can see the products belonging to that category.

The product card/name must make the product's **current available stock** visible. The user should not have to open a separate report just to discover the current quantity.

A product represents one inventory item. Repeated purchases of the same product update its combined available quantity; they do not create duplicate product entries for every purchase.

The current stock is the combined result of stock additions and consumption records. The exact database representation and calculation strategy are technical design decisions, but the displayed balance must remain consistent with the recorded operations.

### 6.1 User-defined low-stock threshold

Low-stock thresholds are configurable by the user **per product**.

- The user chooses the minimum quantity they want to maintain for each product; do not impose one fixed threshold across all products or users.
- Different households and usage patterns vary, so the application must not infer a threshold from household size or apply an automatic universal value.
- The threshold must use the same measurement dimension as its product: Mass, Liquid, or Count. It must not mix incompatible dimensions.
- The user must be able to set and change the threshold for an individual product.
- Provide a text input for the user to enter the minimum stock quantity. This is the confirmed input approach; any particular screen layout or styling shown in a visual proposal is not thereby approved.
- The threshold input must use the measurement dimension and supported units of the product:
  - **Mass:** g or kg.
  - **Liquid:** ml or L.
  - **Count:** generic Units, using whole-number quantities only.
- Do not show or accept an incompatible measurement unit for the selected product. The user-entered threshold represents a quantity of that product, not a separate free-form measurement type.

The exact warning presentation, default enabled/disabled state, threshold-boundary behavior, and final screen layout remain for design review. The previously shared SVG was a proposal only and is not an approved UI design.

### 6.2 Product archive, restore, and permanent deletion

The Web V1 product lifecycle must protect products that already have transaction history.

- **Archive / Hide:** Provide an option to remove a product from its active category list without deleting it. Archiving preserves the product, its current stock, all Purchase/Add and Consume history, and the spending derived from those purchase records.
- **Restore:** Provide a way to restore an archived product to the active inventory. Its previously recorded stock and history must remain intact.
- **Permanent deletion eligibility:** A product may be permanently deleted only when it has **no transaction history**—zero Purchase/Add records and zero Consume records. Show the permanent-delete option only for a product whose transaction history is empty.
- **Products with history:** If a product has even one Purchase/Add or Consume record, do not offer permanent deletion. The product may be archived/hidden and later restored, but its transaction history must not be destroyed through product deletion.

The permanent-delete eligibility check must be enforced by the backend as well as reflected by the UI. A hidden or unavailable UI control alone is not sufficient protection.

## 7. Stock operations

The Android reference uses two product operations: **Add** and **Consume**.

### 7.1 Add — record a purchase or stock addition

When the user adds stock, they enter:

- Quantity being added.
- Amount of money spent.

The amount is required, but **zero is valid**. A user may receive an item for free and record the purchase/addition with an amount of ₹0.

Validation requirements confirmed by the product owner:

- Quantity must be entered.
- Amount must be entered.
- A negative amount must be rejected.
- A negative quantity must be rejected.
- Missing required values must be rejected.
- A zero amount must be accepted for a free item.

Each Add operation is a separate purchase/addition record. Repeated purchases must remain individually traceable rather than being overwritten or collapsed into one purchase.

**Combined stock behaviour (confirmed 2026-12-07):** Every Add operation increases the product's existing available stock by the entered quantity. It never replaces the existing balance. For example, if 2 kg is currently available and the user adds 1 kg, the new available stock is 3 kg. The new Add remains a separate purchase/addition record with its own quantity, amount, date, and time.

Each purchase record must retain its own:
- Associated product.
- Date and time.
- Quantity added.
- Amount spent.

The date, time, and quantity of each purchase must remain available in that product's activity history. New Purchase/Add and Consume records use today's date by default; users may choose today or one of the previous six calendar dates. Future dates are not allowed. The timezone used to determine calendar-date boundaries remains a technical decision to settle before implementation.

### 7.2 Consume — record stock usage

When the user consumes a product, they enter the quantity consumed. The available stock is reduced by that amount.

Example:

- Available rice before consumption: 5 kg.
- Quantity consumed: 3 kg.
- Remaining stock: 2 kg.

The visible product card must reflect the updated current stock.

### 7.3 Insufficient-stock protection

The system must not allow a user to consume more than the currently available stock.

Example:

- Available stock: 2 kg.
- User attempts to consume: 3 kg.
- Expected result: reject the operation, show a clear **red insufficient-stock alert**, and leave the stock unchanged.

The stock balance must never become negative as a result of an accepted Consume operation.

**Open:** Additional Consume-form validation and concurrency handling must be defined during detailed workflow and architecture design.

### 7.4 Transaction editing and deletion

Version 1 follows the Android core transaction behaviour while applying a Web-specific **7-day transaction-date window**. The backend must enforce these rules.

**Date entry**
- Every new Purchase/Add and Consume record defaults to today's date.
- A user may select today or one of the previous six calendar dates (seven calendar dates in total, including today).
- Future transaction dates must be rejected.
- The same date window applies to Purchase/Add and Consume records.
- The timezone used to determine the current calendar date and the window boundary must be explicitly decided during technical design; the frontend and backend must use the same rule.

**Editing**
- A saved Purchase/Add or Consume transaction can be edited only while its existing transaction date remains within the same seven-calendar-date window.
- Once a transaction's existing date falls outside that window, the record becomes read-only in Version 1. This restriction applies to every editable field, not only its date.
- A user cannot make an out-of-window record editable again by changing its date to a recent date.
- For an eligible Purchase/Add record, the editable fields are quantity, compatible measurement unit, amount paid, and transaction date.
- For an eligible Consume record, the editable fields are quantity, compatible measurement unit, and usage date.
- The replacement transaction date must also remain within the allowed window and cannot be in the future.
- Editing preserves the transaction's identity and original creation timestamp. The original creation timestamp is immutable.
- Editing a transaction does not restart or extend its deletion window.
- The system must recompute affected stock and spending results from the updated transaction.
- If an edit would cause derived stock to become negative, reject the entire edit atomically. No part of the edit may be saved.

**Deletion**
- A transaction can be deleted only during the first **30 minutes after its original creation**.
- Show the transaction's Delete option only during that 30-minute window. Once the window expires, hide the Delete option from the UI.
- At or after 30 minutes, deletion must be rejected even if a stale screen or direct request still attempts it.
- The 30-minute limit is measured from the immutable original creation timestamp, not from the purchase/usage date or the last edit.
- Editing a transaction never resets the deletion window.
- The 30-minute deletion rule remains separate from the seven-day transaction-date/editing window.
- A successful deletion removes the transaction and recalculates affected stock and spending totals.

**Backend enforcement**
- The backend must enforce the date-entry window, editing eligibility, and deletion rules, plus the product permanent-deletion eligibility rule in Section 6.1. Frontend controls may communicate whether an action is available, but hiding or disabling a control is not the enforcement or integrity boundary.
- The backend must reject out-of-window dates, edits to out-of-window records, future-dated records, and expired deletion requests even if a client bypasses the UI or sends a direct request.
- Updates and deletions that affect stock or spending must execute atomically so validation failures cannot leave partially updated records or derived totals.

## 8. Product details and combined activity history

### 8.1 Android reference interaction

In the Android application, the user long-presses a product name/card to open the details view for that specific product.

A Web implementation should make product details and history easy to discover and use on touch and desktop devices. It does not have to copy a mobile long-press gesture if a different Web interaction is clearer.

### 8.2 Product details information

The Android reference shows:

1. Product name prominently at the top.
2. Category and measurement dimension/unit beneath the name.
3. Current available stock.
4. Total spending for that product.
5. The selected product's combined chronological activity history below the summary, showing both purchases/additions and consumption.

### 8.3 Combined chronological activity history

The product details view must show **both Purchase/Add and Consume activity together in one chronological history**. The user should be able to understand what was added to the product and what was consumed without having to look in unrelated places.

Each activity remains a separate record and must be identifiable by its type:

- **Purchased / Add:** show the date and time, quantity added, and amount spent.
- **Consumed:** show the date and time and quantity consumed.

For example:

| Date | Activity | Quantity | Amount |
|---|---|---:|---:|
| December 1 | Purchased / Add | +5 kg | ₹300 |
| December 3 | Consumed | −2 kg | — |
| December 5 | Purchased / Add | +3 kg | ₹180 |

The example demonstrates the required distinction:

- The product has one combined current-stock value.
- Purchases remain separate records with their own dates, quantities, and amounts.
- Consumption remains separate from purchases and records the quantity used.
- Product total spending is derived from purchase/Add records only. A Consume record does not add to purchase spending.
- Current stock reflects additions minus consumption.

The product activity history must preserve the distinction between the two activity types while presenting them together chronologically.

**UI/UX note (not an implementation decision):** Compact filters such as All, Purchased, and Consumed were discussed as one possible way to let users focus on a single activity type. This was an example only, not an approved UI design or committed requirement. Kilo Code and designers must not treat these specific buttons, labels, or controls as a fixed implementation plan. The final Web interaction remains a design decision.

## 9. Home spending dashboard

The Android Home dashboard shows the amount spent on inventory purchases during the **current calendar month so far**.

The reporting period begins on the first day of the current month and ends on the current date.

Example: if today is December 5, the dashboard reports spending from December 1 through December 5—not the entire future month of December.

This total represents the purchase amounts recorded through Add operations during that period. A free purchase recorded as ₹0 contributes no monetary spending, while its quantity still contributes to stock.

This is the existing Android behaviour and the current product reference for Web. The exact Web dashboard layout and whether any additional period controls are needed remain to be evaluated.

## 10. Core product behaviour summary

| User action | Required product result |
|---|---|
| Open a category | Show products belonging to that category |
| Add Product | Create a product with a name that is unique within its selected category and one of the three measurement dimensions (Mass, Liquid, or Count) |
| Add stock | Increase the existing available stock by the entered quantity and record a distinct purchase/addition |
| Add a free item | Accept the purchase with amount ₹0 |
| Add invalid values | Reject missing required values and negative quantity/amount |
| View a product card | Show the product's current available stock |
| Archive / Hide a product | Remove it from the active category list while preserving stock and all transaction history |
| Restore a product | Return an archived product to the active inventory with its stock and history intact |
| Permanently delete a product | Offer permanent deletion only when the product has zero Purchase/Add and zero Consume records; otherwise keep Archive / Hide available |

| Consume stock | Decrease the available stock by the consumed quantity |
| Enter a transaction date | Default to today; allow today or the previous six calendar dates; reject future dates |
| Edit a transaction | Allow editing only while the existing transaction date is within the seven-calendar-date window; preserve the original creation timestamp |
| Delete a transaction | Show the Delete option only during the first 30 minutes after original creation; hide it after expiry and enforce the limit on the backend |
| Consume more than available | Reject the operation and show a red insufficient-stock alert |
| Open product details | Show product identity, category/type, current stock, total spending, and a combined chronological history of Purchase/Add and Consume activity |
| Review repeated purchases | Keep each purchase date/time, quantity, and amount as a separate record |
| View Home spending | Show current calendar-month purchase spending through the current date |

## 11. Product scope boundaries

The current product definition focuses on inventory and spending connected to inventory purchases.

The following are not defined as part of this MVP based on the decisions recorded so far:

- Shared or multi-member inventory management.
- Multiple inventories per account.
- A dedicated multi-business inventory or business-accounting system.
- Android–Web synchronization or shared login.
- Income tracking, budgets, bill management, or a broad personal-finance suite.
- A separate expense-only workflow for services or recurring costs that do not have stock quantities.

The last item needs further product clarification because personal Wi-Fi was mentioned as an example for the flexible **Others** category. Do not assume that creating the Others category automatically settles how service-only expenses are recorded.

## 12. Open product decisions

These questions remain open. Kilo Code and other contributors must not invent answers during implementation. See the [Open Product & Technical Questions register](open-questions.md) for the consolidated question list, Android-to-Web parity checks, and technical topics. The PRD remains authoritative for approved behaviour.

| Area | Decision still required |
|---|---|
| Measurement precision and display | What decimal precision, rounding, and quantity-formatting rules should be used? |
| Product identity | Can a user create two products with the same name in one category? |
| Transaction date/timezone | Which timezone determines the seven-calendar-date window and transaction date boundaries? How is transaction time captured and displayed? |
| Product details on Web | Which accessible click/tap interaction replaces Android long-press? |
| Low stock | What defines low stock for Mass, Liquid, and Count products? Do not assume one universal numeric threshold. |
| Others and services | How should a service-like entry such as Wi-Fi be recorded if it has no stock quantity? |
| Spending summary | Confirm the Web display, currency formatting, precision, and rounding rules. |
| Web dashboard | Which additional visualizations or date-range controls, if any, belong in the Web MVP? |
| Empty/loading/error states | Exact presentation and recovery behaviour for the inventory and dashboard views. |

## 13. Android reference versus Web implementation

The Android application is the behaviour reference for the existing Add, Consume, current-stock, product-detail, purchase-history, and current-month-spending concepts.

The Web edition may improve:
- Navigation and interaction affordances.
- Responsive layouts.
- Product-history discoverability.
- Form clarity and validation feedback.
- Loading, empty, and error states.

A Web adaptation must not silently remove or change the underlying product requirements in this PRD. Any material behaviour change must first be proposed to and accepted by the product owner.

The Android app currently has three categories. The Web MVP's four-category definition—including **Others**—is specific to the Web product direction recorded here. Do not assume the Android category set changes automatically.

## 14. Product status and implementation boundary

This PRD records product behaviour; it is not an implementation report.

At the time this baseline was recorded:

| Area | Web status |
|---|---|
| Email-based authentication foundation | Existing implementation |
| One account / one personal inventory requirement | Defined product requirement; inventory model not implemented |
| Four product categories | Defined product requirement; Web inventory feature not implemented |
| Product creation | Behaviour defined at product level; Web workflow not implemented |
| Add and Consume operations | Behaviour defined; Web workflows not implemented |
| Current-stock display | Behaviour defined; Web feature not implemented |
| Product activity history (purchases and consumption) | Behaviour defined; Web feature not implemented |
| Current-month spending summary | Android reference behaviour recorded; Web dashboard not implemented |

The actual repository code, migrations, tests, and reviewed pull requests determine implementation status. Do not claim a feature is implemented merely because it is described here.

## 15. Change control

- This PRD is the authoritative product-requirements source for IntiVentory Web.
- Product changes must be reviewed and accepted by Mahesh before they become requirements.
- Keep proposals and unresolved questions visibly marked as open.
- Update this PRD when the owner confirms a product decision.
- Keep architecture, design, roadmap, and agent instructions aligned with this PRD; do not duplicate the full product specification in those files.
- Android-specific implementation details remain in the Android repository. This PRD defines the Web product direction.
