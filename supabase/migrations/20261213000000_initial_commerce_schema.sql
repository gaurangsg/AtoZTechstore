BEGIN;

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  phone text,
  avatar_path text,
  marketing_consent boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  address_type text NOT NULL DEFAULT 'shipping' CHECK (address_type IN ('shipping', 'billing', 'both')),
  recipient_name text NOT NULL,
  phone text,
  address_line_1 text NOT NULL,
  address_line_2 text,
  locality text,
  city text NOT NULL,
  region text,
  postal_code text NOT NULL,
  country_code char(2) NOT NULL DEFAULT 'IN' CHECK (country_code ~ '^[A-Z]{2}$'),
  delivery_instructions text,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  name text NOT NULL,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  sort_order integer NOT NULL DEFAULT 0,
  seo_title text,
  seo_description text,
  seo_metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(seo_metadata) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (parent_id IS NULL OR parent_id <> id)
);

CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  name text NOT NULL,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  short_description text,
  brand text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  is_featured boolean NOT NULL DEFAULT false,
  specifications jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(specifications) = 'object'),
  attributes jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(attributes) = 'object'),
  seo_title text,
  seo_description text,
  seo_metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(seo_metadata) = 'object'),
  sku text UNIQUE,
  price numeric(12, 2) CHECK (price IS NULL OR price >= 0),
  compare_at_price numeric(12, 2) CHECK (compare_at_price IS NULL OR compare_at_price >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (compare_at_price IS NULL OR price IS NOT NULL AND compare_at_price >= price)
);

CREATE TABLE IF NOT EXISTS public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name text NOT NULL,
  sku text UNIQUE,
  attributes jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(attributes) = 'object'),
  price numeric(12, 2) CHECK (price IS NULL OR price >= 0),
  compare_at_price numeric(12, 2) CHECK (compare_at_price IS NULL OR compare_at_price >= 0),
  status text NOT NULL DEFAULT 'inactive' CHECK (status IN ('active', 'inactive')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, product_id),
  CHECK (compare_at_price IS NULL OR price IS NOT NULL AND compare_at_price >= price),
  CHECK (status <> 'active' OR sku IS NOT NULL AND price IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS public.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id uuid,
  bucket_id text NOT NULL DEFAULT 'product-images' CHECK (bucket_id = 'product-images'),
  storage_path text NOT NULL UNIQUE,
  alt_text text,
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (variant_id, product_id)
    REFERENCES public.product_variants(id, product_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id uuid,
  on_hand integer NOT NULL DEFAULT 0 CHECK (on_hand >= 0),
  reserved integer NOT NULL DEFAULT 0 CHECK (reserved >= 0 AND reserved <= on_hand),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (variant_id, product_id)
    REFERENCES public.product_variants(id, product_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id uuid,
  movement_type text NOT NULL CHECK (
    movement_type IN ('receipt', 'sale', 'customer_return', 'adjustment', 'damage', 'reservation', 'release')
  ),
  quantity_delta integer NOT NULL,
  reference_type text,
  reference_id uuid,
  note text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (variant_id, product_id)
    REFERENCES public.product_variants(id, product_id) ON DELETE RESTRICT,
  CHECK (
    (movement_type IN ('receipt', 'customer_return', 'reservation') AND quantity_delta > 0)
    OR (movement_type IN ('sale', 'damage', 'release') AND quantity_delta < 0)
    OR (movement_type = 'adjustment' AND quantity_delta <> 0)
  )
);

CREATE TABLE IF NOT EXISTS public.carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  guest_token_hash text CHECK (guest_token_hash IS NULL OR guest_token_hash ~ '^[0-9a-f]{64}$'),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'converted', 'abandoned')),
  currency char(3) NOT NULL DEFAULT 'INR' CHECK (currency ~ '^[A-Z]{3}$'),
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((user_id IS NOT NULL) <> (guest_token_hash IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS public.cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id uuid NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id uuid,
  quantity integer NOT NULL CHECK (quantity > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (variant_id, product_id)
    REFERENCES public.product_variants(id, product_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS public.wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wishlist_id uuid NOT NULL REFERENCES public.wishlists(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (variant_id, product_id)
    REFERENCES public.product_variants(id, product_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE DEFAULT (
    'AZ-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
  ),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  guest_email text,
  status text NOT NULL DEFAULT 'pending_payment' CHECK (
    status IN ('pending_payment', 'placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned')
  ),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (
    payment_status IN ('pending', 'paid', 'failed', 'partially_refunded', 'refunded')
  ),
  currency char(3) NOT NULL DEFAULT 'INR' CHECK (currency ~ '^[A-Z]{3}$'),
  subtotal numeric(12, 2) NOT NULL CHECK (subtotal >= 0),
  discount_total numeric(12, 2) NOT NULL DEFAULT 0 CHECK (discount_total >= 0),
  tax_total numeric(12, 2) NOT NULL DEFAULT 0 CHECK (tax_total >= 0),
  delivery_fee numeric(12, 2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
  grand_total numeric(12, 2) NOT NULL CHECK (grand_total >= 0),
  shipping_address_snapshot jsonb NOT NULL CHECK (jsonb_typeof(shipping_address_snapshot) = 'object'),
  billing_address_snapshot jsonb CHECK (
    billing_address_snapshot IS NULL OR jsonb_typeof(billing_address_snapshot) = 'object'
  ),
  customer_note text,
  placed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (discount_total <= subtotal),
  CHECK (grand_total = subtotal - discount_total + tax_total + delivery_fee)
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id uuid,
  product_name_snapshot text NOT NULL,
  product_sku_snapshot text NOT NULL,
  variant_name_snapshot text,
  variant_attributes_snapshot jsonb CHECK (
    variant_attributes_snapshot IS NULL OR jsonb_typeof(variant_attributes_snapshot) = 'object'
  ),
  unit_price numeric(12, 2) NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  discount_amount numeric(12, 2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  tax_amount numeric(12, 2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
  line_total numeric(12, 2) NOT NULL CHECK (line_total >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (variant_id, product_id)
    REFERENCES public.product_variants(id, product_id) ON DELETE SET NULL,
  CHECK (discount_amount <= unit_price * quantity),
  CHECK (line_total = unit_price * quantity - discount_amount + tax_amount)
);

CREATE TABLE IF NOT EXISTS public.order_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  previous_status text,
  new_status text NOT NULL CHECK (
    new_status IN ('pending_payment', 'placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned')
  ),
  changed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  method text NOT NULL CHECK (method IN ('cod', 'online')),
  provider text,
  provider_reference text,
  amount numeric(12, 2) NOT NULL CHECK (amount >= 0),
  currency char(3) NOT NULL DEFAULT 'INR' CHECK (currency ~ '^[A-Z]{3}$'),
  status text NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'paid', 'failed', 'partially_refunded', 'refunded')
  ),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, order_id)
);

CREATE TABLE IF NOT EXISTS public.refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  amount numeric(12, 2) NOT NULL CHECK (amount > 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processed', 'failed')),
  provider_reference text,
  reason text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (payment_id, order_id)
    REFERENCES public.payments(id, order_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE CHECK (code = upper(code) AND code ~ '^[A-Z0-9][A-Z0-9_-]*$'),
  description text,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value numeric(12, 2) NOT NULL CHECK (discount_value > 0),
  currency char(3) CHECK (currency IS NULL OR currency ~ '^[A-Z]{3}$'),
  minimum_order_amount numeric(12, 2) NOT NULL DEFAULT 0 CHECK (minimum_order_amount >= 0),
  maximum_discount_amount numeric(12, 2) CHECK (
    maximum_discount_amount IS NULL OR maximum_discount_amount >= 0
  ),
  max_redemptions integer CHECK (max_redemptions IS NULL OR max_redemptions > 0),
  per_user_limit integer CHECK (per_user_limit IS NULL OR per_user_limit > 0),
  starts_at timestamptz,
  ends_at timestamptz,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'inactive', 'expired')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (discount_type <> 'percentage' OR discount_value <= 100),
  CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at),
  CHECK (discount_type = 'percentage' OR currency IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS public.coupon_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id uuid NOT NULL REFERENCES public.coupons(id) ON DELETE RESTRICT,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  guest_email text,
  coupon_code_snapshot text NOT NULL,
  discount_amount numeric(12, 2) NOT NULL CHECK (discount_amount >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (coupon_id, order_id)
);

CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id uuid,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title text,
  body text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  moderated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  moderated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (variant_id, product_id)
    REFERENCES public.product_variants(id, product_id) ON DELETE RESTRICT,
  UNIQUE (product_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('super_admin', 'admin', 'staff')),
  granted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS addresses_user_idx ON public.addresses(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS addresses_default_type_idx
  ON public.addresses(user_id, address_type) WHERE is_default;
CREATE INDEX IF NOT EXISTS categories_parent_idx ON public.categories(parent_id);
CREATE INDEX IF NOT EXISTS categories_active_order_idx
  ON public.categories(sort_order, name) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS products_category_status_idx ON public.products(category_id, status);
CREATE INDEX IF NOT EXISTS products_active_created_idx
  ON public.products(created_at DESC) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS products_featured_idx
  ON public.products(is_featured, created_at DESC) WHERE status = 'active' AND is_featured;
CREATE INDEX IF NOT EXISTS product_variants_product_status_idx
  ON public.product_variants(product_id, status);
CREATE INDEX IF NOT EXISTS product_images_product_order_idx
  ON public.product_images(product_id, sort_order) WHERE variant_id IS NULL AND is_active;
CREATE INDEX IF NOT EXISTS product_images_variant_order_idx
  ON public.product_images(variant_id, sort_order) WHERE variant_id IS NOT NULL AND is_active;
CREATE UNIQUE INDEX IF NOT EXISTS product_images_primary_product_idx
  ON public.product_images(product_id) WHERE variant_id IS NULL AND is_primary;
CREATE UNIQUE INDEX IF NOT EXISTS product_images_primary_variant_idx
  ON public.product_images(variant_id) WHERE variant_id IS NOT NULL AND is_primary;
CREATE UNIQUE INDEX IF NOT EXISTS inventory_product_only_idx
  ON public.inventory(product_id) WHERE variant_id IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS inventory_variant_idx
  ON public.inventory(variant_id) WHERE variant_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS inventory_movements_target_created_idx
  ON public.inventory_movements(product_id, variant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS inventory_movements_created_by_idx
  ON public.inventory_movements(created_by) WHERE created_by IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS carts_active_user_idx
  ON public.carts(user_id) WHERE user_id IS NOT NULL AND status = 'active';
CREATE UNIQUE INDEX IF NOT EXISTS carts_active_guest_idx
  ON public.carts(guest_token_hash) WHERE guest_token_hash IS NOT NULL AND status = 'active';
CREATE INDEX IF NOT EXISTS carts_expiry_idx ON public.carts(expires_at) WHERE status = 'active';
CREATE UNIQUE INDEX IF NOT EXISTS cart_items_product_only_idx
  ON public.cart_items(cart_id, product_id) WHERE variant_id IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS cart_items_variant_idx
  ON public.cart_items(cart_id, variant_id) WHERE variant_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS wishlist_items_product_only_idx
  ON public.wishlist_items(wishlist_id, product_id) WHERE variant_id IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS wishlist_items_variant_idx
  ON public.wishlist_items(wishlist_id, variant_id) WHERE variant_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS orders_user_created_idx ON public.orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS orders_status_created_idx ON public.orders(status, created_at DESC);
CREATE INDEX IF NOT EXISTS order_items_order_idx ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS order_items_product_variant_idx
  ON public.order_items(product_id, variant_id);
CREATE INDEX IF NOT EXISTS order_status_history_order_created_idx
  ON public.order_status_history(order_id, created_at DESC);
CREATE INDEX IF NOT EXISTS order_status_history_changed_by_idx
  ON public.order_status_history(changed_by) WHERE changed_by IS NOT NULL;
CREATE INDEX IF NOT EXISTS payments_order_created_idx ON public.payments(order_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS payments_provider_reference_idx
  ON public.payments(provider, provider_reference) WHERE provider_reference IS NOT NULL;
CREATE INDEX IF NOT EXISTS refunds_payment_idx ON public.refunds(payment_id, created_at DESC);
CREATE INDEX IF NOT EXISTS refunds_order_idx ON public.refunds(order_id);
CREATE INDEX IF NOT EXISTS refunds_created_by_idx
  ON public.refunds(created_by) WHERE created_by IS NOT NULL;
CREATE INDEX IF NOT EXISTS coupon_redemptions_user_idx
  ON public.coupon_redemptions(coupon_id, user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS coupon_redemptions_order_idx ON public.coupon_redemptions(order_id);
CREATE INDEX IF NOT EXISTS reviews_public_product_idx
  ON public.reviews(product_id, created_at DESC) WHERE status = 'approved';
CREATE INDEX IF NOT EXISTS reviews_user_idx ON public.reviews(user_id);
CREATE INDEX IF NOT EXISTS admin_users_role_idx ON public.admin_users(role);
CREATE INDEX IF NOT EXISTS admin_users_granted_by_idx
  ON public.admin_users(granted_by) WHERE granted_by IS NOT NULL;

COMMIT;
