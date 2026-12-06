# Money Management — Product Knowledge

**Application:** IntiVentory Web  
**Area:** Money Management  
**Status:** Supporting feature notes; detailed Web behavior and data rules remain under review.  
**Last updated:** 2026-12-06

> The [Web PRD](PRD.md) is the single authoritative source for product requirements. This file preserves more detailed Money Management dashboard notes and earlier proposals; it does not override the PRD or establish that the feature is implemented. Where the documents differ, follow the PRD and ask the product owner about any unclear requirement.

---

## 1. Product purpose

Money Management should help the user answer one central question:

**“How am I spending my money?”**

The experience is primarily about understanding the user's spending: how much was spent during a selected period, how spending changed over time, and how that spending is distributed.

Do not expand this scope into income management, budgets, bill management, or other financial features unless those are explicitly decided later.

## 2. Money Management dashboard

The dedicated Money Management page is intended to be a visual spending-analysis dashboard.

### 2.1 Date-range control

Place the date-range control at the top of the dashboard, before the spending overview.

The user should be able to:
- View activity for the last seven days.
- View one month of activity.
- Edit the start and end dates to choose a custom range.

The exact meaning of “one month” (calendar month or rolling month) still needs to be confirmed. The December 1–31 example represents a calendar-month range.

### 2.2 Spending overview

At the top of the dashboard, show the **total amount spent during the currently selected date range**.

Example presentation:

- **Total spent:** ₹12,450
- **Selected period:** December 1–31

The amount and displayed dates must correspond to the same selected range. The example values are illustrative only, not real application data.

### 2.3 Spending activity graph

Show how spending changes over the selected period.

The graph should support useful time groupings such as:
- Daily activity (for example, individual days in a seven-day view).
- Weekly activity (for example, Week 1, Week 2, Week 3, and Week 4 in a month view).

The exact graph style and the boundaries used to define a week remain design/product details to decide. Changing the graph's time grouping must not silently change the dashboard's selected date range.

### 2.4 Circular spending graph

Include a round graph, such as a pie or donut chart, to make the distribution of spending easier to understand.

The purpose is to show how spending is divided within the selected period. The grouping dimension is not finalized yet; possible dimensions include spending categories or purchased products. Do not assume a category model or create categories until that decision is made.

### 2.5 High-spending / frequently purchased products

The initial product discussion also called for surfacing products with significant purchases.

The exact ranking measure still needs confirmation:
- Highest total amount spent on a product.
- Most frequent purchases of a product.
- Highest quantity purchased.

These are different measurements and should not be treated as interchangeable.

---

## 3. Shared date-range behavior

**One date range controls the entire Money Management dashboard.**

When the user changes the date range:
1. The selected start and end dates become the active dashboard period.
2. The spending total is recalculated for that period.
3. The spending activity graph refreshes for the same period.
4. The circular spending graph refreshes for the same period.
5. Product rankings refresh for the same period.

All sections must use the same selected period. A chart must not keep showing data from the previous period while another section shows the newly selected period.

Daily/weekly grouping changes only how the activity graph presents the selected period; it does not replace or modify the shared date filter.

The expected experience is an update of the dashboard data, not a requirement for the user to navigate to separate reports and change each filter independently.

---

## 4. Home dashboard relationship

The Home/Overview dashboard should provide a compact view of the **actual current calendar month's spending activity**.

The dedicated Money Management page provides the detailed overview and analysis for the selected date range.

Keep these purposes distinct:
- **Home/Overview:** A quick view of the current month's purchase spending.
- **Money Management:** Detailed spending analysis for the selected period.

The exact number of cards, chart previews, and metrics on Home remain to be refined against the approved responsive dashboard references.

---

## 5. Data and consistency expectations

These are product-level expectations for future implementation, not claims about the current codebase:

- Display real records from the application's spending/purchase data; do not present illustrative values as real user data.
- Calculate the total and every visualization from the same selected period.
- Keep displayed date labels consistent with the records included in the calculation.
- If no matching records exist, show a clear empty state instead of misleading zero-filled or fabricated activity.
- Provide clear loading and error feedback when dashboard data is being refreshed or cannot be retrieved.

For the Home current-month summary, the Android reference uses amounts entered through Add/purchase operations. The authoritative source for the dedicated Money Management dashboard, any service-only expenses, and the rules for corrections or deleted transactions still need to be defined.

---

## 6. Decisions still open

Do not silently decide these details during implementation:

| Topic | What remains to be decided |
|---|---|
| Spending record source | Whether spending is derived directly from stock purchase/Add transactions, recorded separately, or supported through both paths |
| Circular graph grouping | Categories, products, or another meaningful grouping |
| Product ranking | Total amount spent, purchase frequency, quantity, or more than one ranking |
| One-month range | Calendar month or rolling one-month period |
| Weekly boundaries | Calendar weeks or consecutive seven-day groups within the selected range |
| Additional filters | Whether category or product filters are needed |
| Calculation rules | Handling of edited, deleted, refunded, or corrected purchase records |
| Currency and precision | Display and rounding rules for displayed amounts |

Income tracking, budgeting, and broader personal-finance features are not part of the recorded scope at this stage.

---

## 7. Initial acceptance direction

A future implementation can be evaluated against these agreed behaviors:

- The Money Management page begins with a date-range control and a total-spending overview.
- The overview clearly identifies the period used for the total.
- The dashboard includes a time-based spending activity graph.
- The dashboard includes a circular spending-distribution graph.
- Product purchase/spending insights are considered, with the ranking metric decided before implementation.
- Changing the shared date range refreshes every dashboard section using that same range.
- The activity graph can present daily or weekly groupings without changing the active date range.
- Home/Overview shows the current calendar month's actual spending activity in a compact form.

These criteria describe the intended product experience. They do not indicate that the feature, database schema, calculations, or UI has been implemented or tested.

---

## 8. Related references

- [Home inventory screen reference](../design/home-inventory-screen.svg) — an existing mobile-first visual reference; its current labels require review against the Web PRD before implementation.
- [Cross-platform product baseline](product-baseline.md) — shared IntiVentory product context and the distinction between the Android and Web applications.
- [Web product context](../../PRODUCT.md) — Web application purpose, platform direction, and constraints.
