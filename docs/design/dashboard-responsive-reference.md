# My IntiVentory Dashboard Layout Reference

I’m using this document and the SVG as a reference for the desktop and mobile dashboard layouts while I plan the implementation.

These layouts are starting points for my reference, not final UI decisions. I’ll review the actual design during the relevant phase definition and decide what to keep, change, or remove.

## Desktop layout

- I’m considering a persistent left sidebar.
- The navigation shown in this reference is: Overview, Money, Inventory, Activity, and Settings.
- I’m considering placing the Money and Stock overview cards side by side.
- I’ve placed the inventory categories and recent household activity below those cards in the current layout idea.

## Mobile layout

- I’m considering a compact header with the main content stacked vertically.
- The mobile app bar keeps the IntiVentory name on the left and a dedicated Settings gear button aligned to the far-right.
- Show Settings as a 40 × 40 px rounded-square control with a pale-green background, a centered outlined gear icon, and comfortable touch spacing; keep it in the top app bar rather than the bottom navigation.
- I’ve shown the inventory categories in a two-column grid.
- The bottom navigation in this layout idea is: Home, Money, Stock, and Activity.
- I want the spacing and controls to remain comfortable to use on a touch screen.

## Files

- `dashboard-responsive-reference.svg` — my current desktop and mobile layout ideas, including the Settings button at the top-right of the mobile header.
- `dashboard-responsive-reference.md` — my notes about these layout references.
