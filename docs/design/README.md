# IntiVentory Web — Design References

## Existing Home screen visual reference

- **Reference:** [Home screen design SVG](./home-inventory-screen.svg)
- **Status:** Existing approved visual reference; not implemented in the application.
- **Primary target:** Mobile.
- **Secondary target:** Desktop, adapted from the mobile information hierarchy.

### Reference information hierarchy

1. Personal inventory overview: total items and low-stock count.
2. Current-month spending summary.
3. Low-stock alert.
4. Quick actions shown in the reference: Add an item, Record expense, Update stock, View activity.
5. Recent inventory activity.
6. Fixed bottom navigation shown in the reference: Home, Inventory, Money, Activity.

### Important product alignment

The [Web PRD](../product/PRD.md) is authoritative for product behavior. This SVG predates the clarified one-account/one-personal-inventory model and still contains the label **“MY HOUSEHOLD”** plus household-oriented annotations.

Do not implement that label or infer household membership, shared access, a separate expense-only workflow, low-stock thresholds, or stock rules from this SVG. Those details must follow the PRD and the owner's later decisions.

The SVG is a visual reference only. Its wording and action semantics must be reviewed and refined in the relevant Penpot design review before its screen is implemented.

### Responsive design constraint

Do not compress a desktop dashboard into a phone layout. Design mobile workflows first; expand the same information hierarchy into desktop columns and navigation where appropriate.

### Scope boundary

The reference does not approve inventory database schema, stock calculations, product detail behavior, history semantics, spending-source rules, low-stock thresholds, or final Web navigation behavior. Sample data in the SVG is illustrative.

### Implementation status

No frontend implementation or functional verification is represented by this design reference.
