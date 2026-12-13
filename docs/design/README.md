# IntiVentory Web — Design References

## Frontend design & polish checklist

- **Checklist:** [17-point frontend design & polish checklist](./frontend-polish-checklist.md)

## Home screen visual reference

- **Reference:** [Home screen design SVG](./home-inventory-screen.svg)
- **Status:** Updated product-aligned reference draft; final screen design review and implementation are still pending.
- **Primary target:** Mobile.
- **Secondary target:** Desktop, adapted from the mobile information hierarchy.

### Reference information hierarchy

1. Personal inventory overview: product count and low-stock count.
2. Current-month inventory purchase-spending summary.
3. Low-stock alert based on the user's per-product thresholds.
4. Inventory actions: Add product, Add purchase, Consume stock, and View activity.
5. Recent inventory activity.
6. Fixed bottom navigation shown in the reference: Home, Inventory, Spending, Activity.

### Product alignment

The [Web PRD](../product/PRD.md) is authoritative for product behavior.

- The account represents one person's private inventory; do not use household-member or shared-inventory language.
- IntiVentory tracks physical household products and replenishable essentials only. Bills, utilities, recharges, rent, subscriptions, and service-only charges are out of scope.
- The four fixed categories use application-provided SVG icons. Users cannot customize category icons.
- Individual products are text-based; do not add product emojis, decorative symbols, or user-assigned product icons.
- The personal inventory starts empty. Common products are suggestions during product creation, not automatic inventory records.
- Product creation offers **Scan barcode** and **Add product details**. Barcode lookup is optional and must fall back to Add product details.
- Spending shown in the reference is derived from inventory Purchase/Add records only. It is not a separate expense-only workflow.

### Responsive design constraint

Do not compress a desktop dashboard into a phone layout. Design mobile workflows first; expand the same information hierarchy into desktop columns and navigation where appropriate.

### Scope boundary

This SVG is a visual reference only. It does not approve inventory database schema, stock calculations, transaction rules, final category SVG artwork, product catalogue contents, barcode provider coverage, or the final Spending-page chart design. Any illustrative values are not real user data.

### Implementation status

No frontend implementation or functional verification is represented by this design reference.
