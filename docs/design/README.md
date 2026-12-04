# IntiVentory Web — Design References

## Approved Home screen direction

- **Reference:** [Mobile-first Home screen SVG](./home-screen-mobile-first.svg)
- **Status:** Approved design reference; not implemented in the application.
- **Primary target:** Mobile.
- **Secondary target:** Desktop, adapted from the mobile information hierarchy.

### Approved mobile information hierarchy

1. Household overview: total items and low-stock count.
2. Monthly spending summary.
3. Low-stock alert.
4. Touch-friendly quick actions: Add an item, Record expense, Update stock, View activity.
5. Recent household activity.
6. Fixed bottom navigation: Home, Inventory, Money, Activity.

### Responsive design constraint

Do not compress a desktop dashboard into a phone layout. Design mobile workflows first; expand the same information hierarchy into desktop columns and navigation where appropriate.

### Scope boundary

This approval applies to the Home screen's visual direction and information hierarchy only. It does not approve inventory, money, activity, item-detail screens, database schema, stock rules, or financial semantics. Sample data in the SVG is illustrative.

### Implementation status

No frontend implementation or functional verification is represented by this design reference.
