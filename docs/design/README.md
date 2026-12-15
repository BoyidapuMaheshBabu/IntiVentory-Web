# IntiVentory Web — Design References

## Frontend design & polish checklist

- **Checklist:** [17-point frontend design & polish checklist](./frontend-polish-checklist.md)

## Home screen visual reference

- **Reference:** [Home screen design SVG](./home-inventory-screen.svg)
- **Status:** Older illustrative reference draft; not an approved V1 design. The V1 scope was simplified on 2026-12-16; this reference must be reviewed and revised in Penpot before it is used to guide V1 implementation.
- **Primary target:** Mobile.
- **Secondary target:** Desktop, adapted from the mobile information hierarchy.

### Reference information hierarchy

The existing SVG includes ideas that are not part of the current V1 scope, including low-stock counts/alerts and a dedicated Spending destination. Treat those elements as historical illustration only.

The current V1 screen proposal should focus on:

1. A clear personal inventory overview.
2. A simple current-month purchase-spending summary.
3. Four fixed product categories and current stock.
4. Direct actions for Add product, Add/Purchase stock, and Consume stock.
5. Recent Purchase/Add and Consume activity.

Final navigation, layout, and visual treatment require a new owner-reviewed Penpot design for V1.

### Product alignment

The [Web PRD](../product/PRD.md) is authoritative for product behavior.

- The account represents one person's private inventory; do not use household-member or shared-inventory language.
- IntiVentory tracks physical household products and replenishable essentials only. Bills, utilities, recharges, rent, subscriptions, and service-only charges are out of scope.
- The four fixed categories use application-provided SVG icons. Users cannot customize category icons.
- Individual products are text-based; do not add product emojis, decorative symbols, or user-assigned product icons.
- V1 inventory starts empty and products are created through **Add product details**.
- Curated suggestions, barcode scanning, and external product lookup are deferred and must not appear as V1 dependencies.
- Spending shown in the reference is derived from inventory Purchase/Add records only. It is not a separate expense-only workflow.

### Responsive design constraint

Do not compress a desktop dashboard into a phone layout. Design mobile workflows first; expand the same information hierarchy into desktop columns and navigation where appropriate.

### Scope boundary

This SVG is a visual reference only and is not the current V1 design. It does not approve inventory schema, stock calculations, final category artwork, deferred features, or Spending analytics. Any illustrative values are not real user data. Do not implement controls from this reference until the V1 Penpot design is accepted.

### Implementation status

No frontend implementation or functional verification is represented by this design reference.
