# Phase 2 SEO and cart architecture

## SEO

- Route metadata is centralized behind the `Seo` component.
- Public and protected routes should use route-specific titles and descriptions.
- Canonicals are emitted client-side today, but this is not a complete indexing solution.
- Public product and category pages require build-time or server-side prerendering once Supabase catalogue data exists.
- Recommended prerender integration:
  - Fetch only published catalogue rows during build or regeneration.
  - Emit static HTML for `/`, `/shop`, `/categories/:slug`, and `/products/:slug`.
  - Include unique page metadata and JSON-LD.
  - Generate `sitemap.xml` and catalogue routes from the same published source.
  - Trigger regeneration or cache refresh when catalogue publication changes.
- Account, checkout and admin routes use `noindex,nofollow`.

## Guest cart

The guest cart stores only:

- `productId`
- `variantId`
- `quantity`

It does not store prices, discounts or totals. The persisted value is validated by the local storage utility and must be revalidated against live Supabase catalogue, variant, inventory and discount data before checkout.

## Guest-to-account merge

The later authenticated implementation should:

1. Read and validate the guest cart.
2. Read the authenticated cart.
3. Match entries by product variant identity.
4. Combine quantities with server-side stock limits.
5. Remove deleted, expired or unavailable variants.
6. Revalidate prices and discounts.
7. Persist the merged cart without silently overwriting an existing cart.
