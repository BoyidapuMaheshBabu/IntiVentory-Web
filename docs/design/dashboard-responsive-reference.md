# IntiVentory Responsive Dashboard — Design Reference

**Status:** Awaiting product-owner review  
**Branch:** `design/responsive-dashboard-reference`  
**Scope:** Dashboard layout reference only. This is not an implementation task.

## Purpose

Keep Money Management and Stock Management as two equally important parts of the household product, with a responsive experience for desktop and mobile.

## Shared product structure

- One responsive web application.
- One React application, authentication system, and Supabase backend.
- Money and Stock remain separate, equally important areas.
- The Overview brings both areas together without making either one secondary.
- The four inventory categories are:
  1. Food & Kitchen
  2. Home Care & Cleaning
  3. Personal Care
  4. Other

## Desktop layout

- Persistent left sidebar navigation:
  - Overview
  - Money
  - Inventory
  - Activity
  - Settings
- Overview displays Money Management and Stock Management cards side by side, with equal visual importance.
- Inventory categories appear in a four-column row/grid.
- Recent household activity appears below the category section.
- Settings remains a sidebar navigation item on desktop.

## Mobile layout

- Use a compact top header.
- **Place a Settings button in the top-right corner of the mobile header.**
  - Use a recognizable settings/gear icon.
  - This replaces the profile-style circular `M` placeholder shown in the supplied mobile concept.
  - It should open the Settings area.
- Keep the greeting and household overview content below the header.
- Stack Money Management and Stock Management cards vertically, with equal importance.
- Show inventory categories in a two-column grid.
- Keep bottom navigation: Home, Money, Stock, Activity.
- Do not add Settings to the bottom navigation; the top-right header button is its mobile entry point.
- Ensure controls have comfortable touch targets and do not overlap the header content.

## Money and Stock dashboard responsibilities

**Money Management** may summarize monthly spending, expenses, transactions, category spending, and financial trends.

**Stock Management** may summarize current household stock, low-stock alerts, stock by category, and quantities.

Do not combine unlike measurement units into one total. Weight, volume, and count should be presented separately (for example, kg/g, L/ml, and units/pieces).

## Purchase relationship

A single purchase should be capable of creating both:
- A financial expense record (the amount paid).
- An inventory stock addition (the quantity purchased).

These records should be linked to the same purchase so the user does not need to enter the purchase twice.

## Visual direction from the supplied SVG concept

- Soft sage-green page background.
- Dark teal/green typography and accents.
- White rounded cards.
- Subtle shadows and restrained borders.
- Spacious, readable layout.
- Preserve the existing Android design language while adapting navigation and layout responsively.

## Review checklist

- [ ] Money and Stock have equal visual priority.
- [ ] Desktop sidebar includes Settings.
- [ ] Mobile header has a top-right Settings gear button instead of the `M` placeholder.
- [ ] Mobile bottom navigation remains Home, Money, Stock, Activity.
- [ ] Mobile overview stacks the two service cards.
- [ ] Categories adapt from four columns on desktop to two columns on mobile.
- [ ] Weight, volume, and count are not added together.
- [ ] One purchase can update both money and stock without duplicate entry.

## Change control

This document records the proposed design reference only. Do not treat it as authorization to implement the dashboard or change application code. Review this branch and approve the design before merging it into `main` or using it as the implementation specification.
