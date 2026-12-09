# API and Integration Notes

**Status:** Exploratory technical notes. Authentication is integrated; inventory APIs and barcode lookup are not implemented.

## Product requirements

The [Web PRD](../product/PRD.md) is the authoritative source for product behavior. This document records technical direction and implementation boundaries; it must not create new product requirements.

IntiVentory manages physical household inventory items only. Purchase spending is derived from the inventory Purchase/Add records. Do not create a separate bills, utilities, recharge, rent, subscription, or service-expense integration.

## Current integration

The frontend currently uses the Supabase JavaScript client for authentication. No inventory, purchase, consumption, spending, barcode-scanning, or external product-lookup workflow is implemented.

## Future inventory operations

The following workflows require technical design:
- Product creation and retrieval within the user's single personal inventory.
- Product selection from the curated suggestions catalogue or creation through Add product details.
- Add operations that retain separate purchase records.
- Consume operations that reduce available stock and reject insufficient-stock requests.
- Product-level current-stock and purchase-history views.
- Home current-month purchase-spending summary and any accepted Spending-page analysis.
- Inventory-specific Row Level Security (RLS), ownership checks, and atomic stock operations.

These are workflow areas, not approved custom endpoint paths, HTTP methods, database tables, or payload definitions.

## Barcode scanning and external product lookup

**Accepted integration direction; not implemented.**

### Browser barcode decoding

- Use a browser-compatible local decoder such as [ZXing for JavaScript — browser layer](https://github.com/zxing-js/browser) (the @zxing/browser package) to read supported barcodes from the device camera.
- Barcode decoding happens on the user's device. Decoding a barcode does not itself require an external product-data API request.
- Request camera access only after the user chooses **Scan barcode**. Explain permission denial and provide the Add product details fallback.
- Verify the barcode formats supported by the selected decoder and test real packaging/device combinations before claiming scanner coverage.

### Product-data lookup

- The selected provider direction is the Open Food Facts product-data ecosystem's universal product lookup, using API v3 and product_type=all.
- Official endpoint reference: [Get Product Data](https://openfoodfacts.github.io/documentation/docs/Product-Opener/v3/products/get-api-v3-product-code/).
- Official cross-database scanning guide: [Scanning cosmetics, pet food and other products](https://openfoodfacts.github.io/openfoodfacts-server/api/tutorials/scanning-cosmetics-pet-food-and-other-products/).
- The universal lookup can route a barcode to the relevant Open Food Facts, Open Beauty Facts, Open Pet Food Facts, or Open Products Facts database when an entry exists. Open Products Facts is described by its maintainers as experimental; coverage of household-cleaning products and products commonly sold in India must be verified rather than assumed.
- Identify requests using the provider's documented User-Agent format. Evaluate a server-side request proxy, such as a Supabase Edge Function, if needed to set the required identification header and centralize rate-limit/error handling. Verify the project's current free-tier quotas before relying on server-side execution.
- Check the provider's current terms, rate limits, attribution and data-licence requirements at implementation time. A small free quota is acceptable for the integration objective; do not assume unlimited requests or a production SLA.

### Data safety and fallback

- Treat returned product information as untrusted suggestions. Validate the response shape and let the user review and correct the product name/category before saving.
- Do not use API data to create stock, a purchase, purchase amount, or user-specific low-stock threshold.
- Do not assume every barcode exists in the provider databases.
- If scanning fails, no match is found, the API is unavailable, or a request is rate-limited, allow the user to continue through **Add product details**.
- Avoid duplicate products when a scanned barcode already maps to an existing product in that user's inventory; the exact matching and user prompt remain to be designed.
- Do not make barcode lookup a dependency for normal product creation or inventory use.

## Open technical decisions

- Product, purchase, and consumption data schema.
- How current stock is calculated and protected against concurrent updates.
- Atomicity and validation for Add and Consume operations.
- User-owned data isolation and inventory-specific RLS policies.
- Barcode field storage, uniqueness scope, and duplicate-match UX.
- Camera permission handling, supported formats, and browser compatibility.
- Product-data response fields to map into the current product form.
- Provider quotas/terms and server-side request design at implementation time.
- Input-validation approach and error conventions.

Do not design household, household-member, role, shared-inventory, or general-finance resources. The PRD defines one personal inventory per authenticated account.

## Security constraints

- Never expose Supabase service-role credentials in browser code.
- Enforce authorization at the database/server boundary, not only in the frontend.
- Scope each user's inventory data to the authenticated owner.
- Validate untrusted input at the appropriate trust boundary.
- Test that one account cannot read or modify another account's inventory or purchase records.
