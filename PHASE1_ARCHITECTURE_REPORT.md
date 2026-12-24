# AtoZTechstore - Phase 1 Architecture Report

## 1. Scope and inspection status

Inspection was read-only. No file in `D:\AtoZ` or `D:\Bitty Bites` was modified.

The original workspace currently contains only `CLAUDE.md`. The reference project is a Vite + React 19 application backed by an Express 5 API and MySQL/TiDB-style database.

## 2. Current reference architecture

### Frontend

- React 19 with JSX and Vite.
- Manual `window.location.pathname` routing rather than React Router.
- One large `src/App.jsx` file owns global state, authentication, cart, favourites, account, checkout, and page selection.
- `src/SiteSections.jsx` owns homepage sections.
- `src/components/ProductCard.jsx` is a reusable product card component, but it is tightly coupled to the Bitty Bites catalog shape.
- `src/components/AddressMapPicker.jsx` provides address-map interaction.
- `src/data/catalog.js` loads catalog data from the root `catalog.json`.
- `swiper` provides homepage and review carousels.
- CSS is split into `css/style.css` and `css/auth.css`.
- Responsive behavior uses media queries, a fixed header, animated mobile menu, search overlay, toast components, loader, and reduced-motion styles.

### Backend

- `server.js` contains all Express routes, middleware, authentication, session handling, order logic, and owner operations.
- MySQL is accessed through a `mysql2/promise` connection pool.
- Authentication uses server-side Express sessions and password hashes created with `bcryptjs`.
- `express-session` stores session state; MySQL session storage is enabled in production.
- Cart and favourites are session-backed for authenticated users.
- Checkout creates orders and order items in a transaction.
- The owner dashboard is protected by a server-side email allowlist.
- Nodemailer and Twilio-style OTP integrations are present.
- The server can serve the Vite build and expose API routes.

### Database

The reference schema includes:

- `users`
- `orders`
- `order_items`
- `customer_profiles`
- `order_fulfillment`

The schema is suitable for a small restaurant flow but does not model reusable products, variants, inventory, categories, payments, coupons, reviews, or wishlist records independently.

### Deployment

- Vite build output is served from `dist`.
- Vercel and Netlify configuration files are present.
- Serverless entry points wrap the Express app.
- Root routes and customer routes are rewritten to the server entry point.

## 3. Reusable reference elements

### A. Reusable with minimal changes

- Sticky header interaction and active navigation state.
- Search-panel behavior, including backdrop dismissal, Escape handling, and input focus.
- Mobile menu clipping/animation pattern.
- Toast viewport and timed-dismiss behavior.
- Loading/intro and loading-spinner patterns.
- Accessible focus-visible styles.
- Swiper configuration and responsive breakpoints.
- Scroll progress and back-to-top behavior.
- Reusable product-card interaction structure.
- Responsive two-column account, cart, and checkout layouts.
- Reduced-motion handling.

These patterns should be adapted to AtoZ design tokens and the React Router structure rather than copied verbatim.

### B. Reusable after redesign

- Desktop/mobile navigation markup.
- Search overlay visual design.
- Cart row, quantity stepper, and empty-cart presentation.
- Account/profile form layout.
- Auth forms and OTP UI.
- Address selection interaction.
- Owner/admin table and status controls.
- Loader and toast visuals.
- Generic product-grid CSS and hover behavior.
- Homepage section composition: hero, feature grid, story, reviews, FAQ, and footer structure.

These need a premium AtoZ visual system and must not retain the reference green, restaurant, or food-oriented content.

### C. Must be rebuilt for the new business

- Catalogue data model.
- Product-detail routing and variant selection.
- Image gallery and thumbnail navigation.
- Variant-aware cart item identity.
- Stock, SKU, inventory, and availability handling.
- Category and price filtering.
- Order item snapshots.
- Product, variant, and category administration.
- Customer order history and tracking.
- Coupon, discount, and sales reporting.
- Supabase authentication and authorization.
- Public SEO metadata and structured data.

### D. Should not be reused

- MySQL-specific schema and direct password storage.
- Express session cart and wishlist storage.
- `window.location.pathname` routing.
- Large monolithic `App.jsx` state ownership.
- Restaurant catalog data and hardcoded food categories.
- Food-specific copy and healthcare or customer claims.
- Owner authorization based on an email value from environment configuration.
- Any Bitty Bites customer data or database credentials.
- `.env` or SQL backup contents.
- Reusable assets containing food imagery or testimonial identities.

The project rules prohibit carrying over database credentials, secrets, backups, customer data, or unrelated business logic.

## 4. Proposed AtoZ frontend architecture

Recommended structure:

```text
atoz/
  frontend/
    public/
      images/
      robots.txt
      sitemap.xml
    src/
      app/
        App.jsx
        router.jsx
      components/
        layout/
        commerce/
        forms/
        feedback/
        seo/
      features/
        catalogue/
        auth/
        account/
        cart/
        checkout/
        orders/
        wishlist/
        admin/
      hooks/
      lib/
        supabase.js
        api.js
      styles/
        tokens.css
        globals.css
        layout.css
        components/
      pages/
      types/
  backend/
    src/
      app.js
      server.js
      config/
      middleware/
      routes/
      services/
      validators/
      integrations/
      repositories/
    migrations/
    tests/
  package.json
  .env.example
```

The initial language should remain JavaScript. TypeScript may be introduced later if a clear domain-model or team-maintenance need is identified and approved.

Business logic should be organized in services/repositories rather than React components or route handlers.

## 5. Proposed backend architecture

- Express is used for server-only operations and protected APIs.
- Supabase JS is used with the browser-safe anon key only in the frontend.
- The backend uses `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` exclusively for privileged operations.
- Supabase Auth is the source of customer identity.
- Frontend route protection is a UX guard; protected APIs must verify the session/token and RLS must enforce record ownership.
- Admin authorization must be derived from a server-controlled role or membership record, never a frontend boolean or role claim alone.
- Zod or a comparable validation library validates request bodies.
- Central middleware handles authentication, authorization, validation errors, rate limiting, CORS, logging, and safe error responses.
- Cart totals, discounts, delivery charges, stock, and payment status must be calculated or verified on the server.

## 6. Product and variant model

The core catalogue should support a product/variant hierarchy:

- `product`: stable identity, brand, category, slug, descriptions, publication status, SEO metadata.
- `product_variant`: model/version or colour-specific identity, SKU, variant-specific price, discount, stock reference, and images.
- `product_image`: variant or product image, sort order, alt text, storage path.
- `inventory`: server-owned stock quantity and reservation policy.

A variant is a sellable configuration of a product, not a duplicate product. The UI must allow variant-specific images, prices, SKUs, and stock only when such fields exist in supplied data.

Product cards and quick views should consume normalized catalogue DTOs rather than duplicate product fields.

## 7. Proposed routes

### Public storefront

- `/`
- `/shop`
- `/categories`
- `/categories/:slug`
- `/products/:slug`
- `/search`
- `/about`
- `/contact`
- `/wishlist`
- `/cart`
- `/checkout`

### Authentication and account

- `/login`
- `/signup`
- `/password-reset`
- `/account`
- `/account/profile`
- `/account/addresses`
- `/account/orders`
- `/account/orders/:orderId`
- `/account/security`

### Administration

- `/admin/login`
- `/admin`
- `/admin/products`
- `/admin/products/:productId`
- `/admin/categories`
- `/admin/variants`
- `/admin/inventory`
- `/admin/orders`
- `/admin/customers`
- `/admin/coupons`
- `/admin/reviews`
- `/admin/reports`

Routes should be declared in React Router. Server/hosting rewrites must allow React Router paths to reach the frontend without exposing backend state.

## 8. Database design outline

Use Supabase PostgreSQL with UUID primary keys and `numeric(12,2)` or integer minor units for monetary values. Use migrations and a separate seed script containing only approved, non-sensitive data.

| Table | Purpose |
|---|---|
| `profiles` | Customer profile linked to `auth.users` |
| `addresses` | Saved customer addresses |
| `categories` | Category hierarchy and SEO fields |
| `products` | Published and draft product records |
| `product_variants` | Models, colours, SKU, variant price and variant metadata |
| `product_images` | Product/variant image references and alt text |
| `inventory` | Stock quantities and reservation state |
| `carts` | One current cart per authenticated or session-defined customer context |
| `cart_items` | Variant-aware cart entries |
| `wishlists` | Customer wishlist |
| `wishlist_items` | Wishlist product/variant entries |
| `orders` | Customer order and lifecycle status |
| `order_items` | Immutable product/variant snapshots |
| `payments` | Gateway transaction and payment status records |
| `coupons` | Coupon rules and usage limits |
| `reviews` | Moderated genuine customer reviews |
| `admin_users` | Server-controlled admin role and authorization mapping |

Add foreign keys, unique constraints, indexes for slug and foreign-key lookups, timestamps, soft publication fields, and status enums/check constraints.

RLS is required for customer-owned profiles, addresses, carts, wishlists, and orders. Admin operations should run through protected backend APIs with server-side authorization and should not rely on frontend role claims.

## 9. Supabase integration boundaries

### Frontend environment

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Backend environment

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

The service-role key must never be copied into Vite code or public bundles.

Supabase Storage buckets should be separate for product images and product banners. Public read access can be used only for approved published media; uploads and deletes must use protected backend operations and restricted file types/sizes.

## 10. Recommended dependencies

### Frontend

- `react`
- `react-dom`
- `react-router-dom`
- `@supabase/supabase-js`
- `swiper`
- `lucide-react` or a similarly maintained icon package, with deliberate icon usage
- `react-hook-form`
- `zod`

Additional dependencies should be added only after a specific implementation need is confirmed.

### Backend

- `express`
- `@supabase/supabase-js`
- `zod`
- `helmet`
- `cors`
- `express-rate-limit`
- `pino` or another structured logger
- `dotenv`
- gateway SDK only after a gateway is selected

Avoid reusing `express-session`, `mysql2`, `bcryptjs`, and MySQL session storage for the Supabase architecture because Supabase Auth will manage customer identity.

## 11. SEO rendering recommendation

React client-side rendering alone is not sufficient for reliable public catalog indexing.

The recommended approach is:

1. Use Vite/React for the interactive application.
2. Prerender public, data-backed routes such as `/shop`, `/categories/:slug`, and `/products/:slug` to static HTML during build or deployment.
3. Generate each prerendered page from published Supabase catalogue records only.
4. Render page-specific title, description, canonical URL, Open Graph metadata, breadcrumb JSON-LD, and product/offer JSON-LD when real price and availability data exist.
5. Generate `robots.txt` and `sitemap.xml` from the same published catalogue source.
6. Serve protected account/admin routes as normal SPA routes.
7. Use a hosting 404/route fallback for newly created routes that are not present in the last prerendered build, with a cache-safe rebuild or on-demand regeneration job.

If dynamic publishing requires immediate indexability, add a server-side prerender service or migrate only public routes to an SSR framework later. Client metadata effects alone should not be considered the SEO implementation.

Before implementation, confirm whether Vercel or Netlify is the deployment target and whether the catalogue build will have Supabase access at deploy time.

## 12. Development risks

- **Reference logic contamination:** avoid transferring food, session, or manual-auth patterns into AtoZ.
- **Product-data availability:** a product catalog cannot be completed without approved prices, images, specifications, variants, stock, and warranty wording.
- **SEO freshness:** prerendered catalogue pages can become stale unless publication automatically triggers a rebuild or cache refresh.
- **Supabase key exposure:** accidental use of the service-role key in Vite would be a critical security issue.
- **Role authorization:** frontend admin checks are insufficient; every privileged API must verify server-side authorization.
- **Payment trust:** prices and payment status must never originate from browser state.
- **Variant complexity:** cart, inventory, order snapshots, and URLs must use variant IDs consistently.
- **Image storage:** filenames and public URLs must not become the product's only stable identity.
- **Commercial claims:** customer testimonials, ratings, warranties, certifications, and health claims must not be invented.
- **Scope creep:** do not implement a complete payment, customer, or admin system before gateway, COD, and business rules are confirmed.

## 13. Phase 1 approval gates

Phase 1 is complete as analysis only. Before Phase 2:

1. Approve the proposed frontend/backend folder structure.
2. Approve React Router and modular CSS.
3. Approve Supabase as the data/auth platform.
4. Confirm Vercel or Netlify and the SEO prerender strategy.
5. Confirm whether Supabase project provisioning and credentials are available.
6. Supply approved product information and assets.
7. Explicitly approve starting Phase 2 implementation.
