# IntiVentory Responsive Dashboard — Design Reference

**Status:** Draft for product-owner review  
**Branch:** `design/mobile-settings-dashboard-reference`  
**Scope:** Reference documentation and SVG only. This change does not implement the dashboard in React or alter application behavior.

## Purpose

Preserve the approved responsive dashboard direction as a version-controlled reference in GitHub. Notion is not required for this workflow; GitHub is the project's design-decision and review reference for this change.

## Responsive product direction

IntiVentory is one responsive web application with one React application, one authentication system, one Supabase backend, and shared business logic.

### Desktop

- Use a persistent left sidebar.
- Navigation: Overview, Money, Inventory, Activity, Settings.
- Show Money management and Stock management as two equally important overview cards side by side.
- Show the four inventory categories and recent household activity below the overview cards.

### Mobile

- Use a compact header and bottom navigation.
- Keep the overview content vertically stacked and touch-friendly.
- Keep the same two core services: Money and Stock.
- Show inventory categories in a two-column grid.
- Bottom navigation: Home, Money, Stock, Activity.
- **Place a dedicated Settings gear button at the top-right of the mobile header.** This is the specific refinement in this revision. The gear button replaces the previous placeholder profile initial in this concept; whether profile access should be combined with Settings or placed elsewhere remains open for review.

## Core product decisions represented

- Money management and Stock management have equal importance.
- A purchase should connect its financial expense and the stock it adds, avoiding duplicate purchase entry.
- Stock quantities must remain separated by measurement family: weight (kg/g), volume (L/ml), and count (units/pieces). Do not combine unlike units into one total.
- Categories:
  1. Food & Kitchen
  2. Home Care & Cleaning
  3. Personal Care
  4. Other

## Visual direction

- Soft sage background: `#EFF3EC`
- Dark teal headings and accents: `#245849`
- Supporting text: `#7C8981`
- White cards with subtle borders and restrained shadows
- Rounded cards, clear spacing, and readable hierarchy

## Review boundary

This branch is intentionally separate from `main`. Review the SVG and this document before merging. Do not treat this reference as permission to implement the dashboard yet. Any further product decisions or visual changes should be made on this branch and reviewed before merge.

## Files

- `dashboard-responsive-reference.svg` — desktop and mobile concept, including the revised mobile Settings button.
- `dashboard-responsive-reference.md` — design decisions, responsive rules, and review boundary.
