# Detailed Spending Analytics — Supporting Concept

**Application:** IntiVentory Web  
**Area:** Spending derived from inventory purchases  
**Status:** Supporting concept for [deferred candidate FC-007](README.md#fc-007-detailed-spending-analytics); not approved and not part of V1. The [Web PRD](../PRD.md) remains authoritative.  
**Last reviewed:** 2026-12-16

> **V1 boundary:** The first release includes only a simple current-calendar-month purchase-spending total on Home. Everything in this document about a dedicated Spending page, custom date ranges, charts, distributions, rankings, and additional filters is a future-version proposal, not an approved V1 requirement. It does not define a general money-management product and must not introduce bill, utility, recharge, rent, subscription, income, budget, or service-only expense workflows.

## 1. Purpose

The spending view answers:

**“How much have I spent purchasing the products in my personal inventory, and how is that spending changing?”**

All spending shown here must come from the application's inventory Purchase/Add records. A Consume operation changes stock but does not create spending. A free purchase recorded as ₹0 changes stock but contributes zero to the spending total.

The spending view is secondary to the core inventory workflows. It helps the user understand purchase costs without changing IntiVentory into a general-purpose finance application.

## 2. Future Spending dashboard concept

The dedicated navigation label should be **Spending**, not a broad "Money Management" label.

### 2.1 Date-range control

A proposed spending dashboard may let the user:
- View the last seven days.
- View one month of activity.
- Choose a custom start and end date.

The exact meaning of “one month” (calendar month or rolling month) remains open. A date-range change must apply consistently to all metrics and charts on the page.

### 2.2 Purchase-spending overview

Show the total amount spent on inventory purchases during the selected date range, with the period stated clearly.

Illustrative presentation only:
- **Purchase spending:** ₹12,450
- **Selected period:** December 1–31

The amount and displayed dates must correspond to the same selected range.

### 2.3 Purchase-spending activity

A time-based graph may show how inventory purchase spending changes over the selected period, grouped by day or week. The graph style and weekly boundaries remain design details to decide.

### 2.4 Purchase distribution

A circular chart (for example, a pie or donut) may show how purchase spending is distributed across the four fixed inventory categories or across products. The grouping choice remains open; do not create new categories to support the chart.

### 2.5 Product purchase insights

A product insight section may surface products with significant purchase activity. The ranking metric remains open:
- Highest total amount spent on a product.
- Most frequent purchases of a product.
- Highest quantity purchased.

These are different measurements and must not be treated as interchangeable.

## 3. Shared date-range behavior

If the dedicated Spending page uses a date-range filter, one selected range must control every metric and visualization on that page:
1. Purchase-spending total.
2. Time-based purchase-spending graph.
3. Purchase-distribution chart.
4. Product purchase insights.

Changing a graph grouping from daily to weekly changes only the graph presentation; it must not change the selected date range.

## 4. Home dashboard relationship

Home/Overview should show a compact summary of actual inventory purchase spending for the current calendar month to date.

The Home summary and dedicated Spending view must use the same purchase source: Purchase/Add records. They may present different levels of detail:
- **Home:** a quick current-month purchase-spending summary.
- **Spending:** detailed purchase-spending analysis for a selected period.

The final card layout and navigation treatment remain subject to design review.

## 5. Data and calculation expectations

- Use actual Purchase/Add records associated with products in the authenticated user's personal inventory.
- Do not include Consume records in spending totals.
- Do not create a separate spend record for a bill, utility, recharge, rent, subscription, or service without a physical inventory product.
- Recalculate affected spending after an eligible purchase edit or deletion, using the same source records as stock calculations.
- Use the same selected date range for all metrics and visualizations.
- Show a clear empty state when no purchases match the selected period.
- Mark example values as illustrative; never present sample values as a real user's spending.

## 6. Decisions still open

| Topic | What remains to be decided |
|---|---|
| One-month range | Calendar month or rolling month |
| Weekly boundaries | Calendar weeks or consecutive seven-day groups |
| Purchase-distribution grouping | Fixed categories or products |
| Product ranking | Total amount spent, purchase frequency, quantity, or more than one ranking |
| Additional filters | Whether category or product filters are needed |
| Currency precision | Display and rounding rules for INR and paise |
| Correction behavior | Exact treatment of eligible purchase edits and deletions in every visualization |

Income, budgets, bills, utilities, recharges, rent, subscriptions, and service-only expenses are outside this feature and must not be added to its open questions.

## 7. Future-version acceptance direction

A later-version implementation may be evaluated against these behaviors:
- The Home view shows current-calendar-month spending from actual inventory Purchase/Add records.
- The Spending page, if later approved, identifies the selected reporting period and total inventory purchase spending.
- Every visualization on the Spending page uses the same selected date range.
- Charts and product insights use only the authenticated user's inventory purchase records.
- Empty, loading, and error states are clear.
- No service-only, bill, or general-finance transactions appear in this view.

These are product directions and acceptance criteria, not evidence that the Spending page, calculations, or UI have been implemented.

## 8. Related references

- [Deferred product-candidate register](README.md)
- [Authoritative Web PRD](../PRD.md)
- [Cross-platform product baseline](../product-baseline.md)
- [Concise Web product context](../../../PRODUCT.md)
