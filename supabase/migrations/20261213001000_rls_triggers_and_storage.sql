BEGIN;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'profiles', 'addresses', 'categories', 'products', 'product_variants',
    'product_images', 'inventory', 'carts', 'cart_items', 'wishlists',
    'wishlist_items', 'orders', 'payments', 'refunds', 'coupons', 'reviews',
    'admin_users'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS set_updated_at ON public.%I', table_name);
    EXECUTE format(
      'CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()',
      table_name
    );
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NULLIF(btrim(COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')), '')
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

DROP TRIGGER IF EXISTS on_auth_user_email_updated ON auth.users;
CREATE TRIGGER on_auth_user_email_updated
AFTER UPDATE OF email ON auth.users
FOR EACH ROW
WHEN (OLD.email IS DISTINCT FROM NEW.email)
EXECUTE FUNCTION public.handle_new_auth_user();

CREATE OR REPLACE FUNCTION public.assert_active_product_is_sellable()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  target_product_id uuid;
  product_status text;
  product_sku text;
  product_price numeric(12, 2);
BEGIN
  IF TG_TABLE_NAME = 'products' THEN
    target_product_id := NEW.id;
  ELSIF TG_OP = 'DELETE' THEN
    target_product_id := OLD.product_id;
  ELSE
    target_product_id := NEW.product_id;
  END IF;

  SELECT status, sku, price
    INTO product_status, product_sku, product_price
    FROM public.products
   WHERE id = target_product_id;

  IF FOUND
     AND product_status = 'active'
     AND NOT EXISTS (
       SELECT 1
         FROM public.product_variants
        WHERE product_id = target_product_id
          AND status = 'active'
     )
     AND (product_sku IS NULL OR product_price IS NULL) THEN
    RAISE EXCEPTION 'An active product without active variants requires a product SKU and price.'
      USING ERRCODE = '23514';
  END IF;

  IF TG_TABLE_NAME = 'product_variants' AND TG_OP = 'UPDATE' THEN
    IF OLD.product_id IS DISTINCT FROM NEW.product_id THEN
      SELECT status, sku, price
        INTO product_status, product_sku, product_price
        FROM public.products
       WHERE id = OLD.product_id;

      IF FOUND
         AND product_status = 'active'
         AND NOT EXISTS (
           SELECT 1
             FROM public.product_variants
            WHERE product_id = OLD.product_id
              AND status = 'active'
         )
         AND (product_sku IS NULL OR product_price IS NULL) THEN
        RAISE EXCEPTION 'An active product without active variants requires a product SKU and price.'
          USING ERRCODE = '23514';
      END IF;
    END IF;
  END IF;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS assert_active_product_sellable ON public.products;
CREATE TRIGGER assert_active_product_sellable
AFTER INSERT OR UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.assert_active_product_is_sellable();

DROP TRIGGER IF EXISTS assert_variant_product_sellable ON public.product_variants;
CREATE TRIGGER assert_variant_product_sellable
AFTER INSERT OR UPDATE OR DELETE ON public.product_variants
FOR EACH ROW EXECUTE FUNCTION public.assert_active_product_is_sellable();

CREATE OR REPLACE FUNCTION public.apply_inventory_movement()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.movement_type IN ('reservation', 'release') THEN
    UPDATE public.inventory
       SET reserved = reserved + NEW.quantity_delta
     WHERE product_id = NEW.product_id
       AND variant_id IS NOT DISTINCT FROM NEW.variant_id
       AND reserved + NEW.quantity_delta >= 0
       AND reserved + NEW.quantity_delta <= on_hand;
  ELSE
    UPDATE public.inventory
       SET on_hand = on_hand + NEW.quantity_delta
     WHERE product_id = NEW.product_id
       AND variant_id IS NOT DISTINCT FROM NEW.variant_id
       AND on_hand + NEW.quantity_delta >= reserved;
  END IF;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Inventory movement does not match an inventory record or violates stock limits.'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS apply_inventory_movement ON public.inventory_movements;
CREATE TRIGGER apply_inventory_movement
AFTER INSERT ON public.inventory_movements
FOR EACH ROW EXECUTE FUNCTION public.apply_inventory_movement();

CREATE OR REPLACE FUNCTION public.protect_inventory_movement_history()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'Inventory movements are append-only.'
      USING ERRCODE = '23514';
  END IF;

  IF ROW(
       NEW.product_id, NEW.variant_id, NEW.movement_type, NEW.quantity_delta,
       NEW.reference_type, NEW.reference_id, NEW.note, NEW.created_at
     ) IS DISTINCT FROM ROW(
       OLD.product_id, OLD.variant_id, OLD.movement_type, OLD.quantity_delta,
       OLD.reference_type, OLD.reference_id, OLD.note, OLD.created_at
     ) THEN
    RAISE EXCEPTION 'Inventory movements are append-only.'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_inventory_movement_history ON public.inventory_movements;
CREATE TRIGGER protect_inventory_movement_history
BEFORE UPDATE OR DELETE ON public.inventory_movements
FOR EACH ROW EXECUTE FUNCTION public.protect_inventory_movement_history();

CREATE OR REPLACE FUNCTION public.record_order_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.order_status_history (order_id, previous_status, new_status, changed_by)
    VALUES (NEW.id, NULL, NEW.status, auth.uid());
  ELSIF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.order_status_history (order_id, previous_status, new_status, changed_by)
    VALUES (NEW.id, OLD.status, NEW.status, auth.uid());
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS record_order_status_change ON public.orders;
CREATE TRIGGER record_order_status_change
AFTER INSERT OR UPDATE OF status ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.record_order_status_change();

CREATE OR REPLACE FUNCTION public.enforce_refund_limit()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  payment_amount numeric(12, 2);
  committed_refunds numeric(12, 2);
BEGIN
  SELECT amount
    INTO payment_amount
    FROM public.payments
   WHERE id = NEW.payment_id
     AND order_id = NEW.order_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Refund payment does not match an existing payment.'
      USING ERRCODE = '23503';
  END IF;

  IF NEW.status IN ('pending', 'processed') THEN
    SELECT COALESCE(sum(amount), 0)
      INTO committed_refunds
      FROM public.refunds
     WHERE payment_id = NEW.payment_id
       AND id IS DISTINCT FROM NEW.id
       AND status IN ('pending', 'processed');

    IF committed_refunds + NEW.amount > payment_amount THEN
      RAISE EXCEPTION 'Refund amounts cannot exceed the payment amount.'
        USING ERRCODE = '23514';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_refund_limit ON public.refunds;
CREATE TRIGGER enforce_refund_limit
BEFORE INSERT OR UPDATE OF payment_id, order_id, amount, status ON public.refunds
FOR EACH ROW EXECUTE FUNCTION public.enforce_refund_limit();

CREATE OR REPLACE FUNCTION public.current_admin_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT role
    FROM public.admin_users
   WHERE user_id = auth.uid()
   LIMIT 1
$$;

REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.assert_active_product_is_sellable() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.apply_inventory_movement() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.protect_inventory_movement_history() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.record_order_status_change() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.enforce_refund_limit() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.current_admin_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_admin_role() TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS profiles_read_own ON public.profiles;
CREATE POLICY profiles_read_own ON public.profiles
  FOR SELECT TO authenticated USING (id = auth.uid());
DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS addresses_owner_access ON public.addresses;
CREATE POLICY addresses_owner_access ON public.addresses
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS categories_public_read ON public.categories;
CREATE POLICY categories_public_read ON public.categories
  FOR SELECT TO anon, authenticated USING (status = 'active');

DROP POLICY IF EXISTS products_public_read ON public.products;
CREATE POLICY products_public_read ON public.products
  FOR SELECT TO anon, authenticated
  USING (
    status = 'active'
    AND EXISTS (
      SELECT 1 FROM public.categories c
       WHERE c.id = category_id AND c.status = 'active'
    )
  );

DROP POLICY IF EXISTS product_variants_public_read ON public.product_variants;
CREATE POLICY product_variants_public_read ON public.product_variants
  FOR SELECT TO anon, authenticated
  USING (
    status = 'active'
    AND EXISTS (
      SELECT 1 FROM public.products p
       WHERE p.id = product_id AND p.status = 'active'
    )
  );

DROP POLICY IF EXISTS product_images_public_read ON public.product_images;
CREATE POLICY product_images_public_read ON public.product_images
  FOR SELECT TO anon, authenticated
  USING (
    is_active
    AND EXISTS (
      SELECT 1 FROM public.products p
       WHERE p.id = product_id AND p.status = 'active'
    )
    AND (
      variant_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.product_variants v
         WHERE v.id = product_images.variant_id
           AND v.product_id = product_images.product_id
           AND v.status = 'active'
      )
    )
  );

DROP POLICY IF EXISTS inventory_admin_read ON public.inventory;
CREATE POLICY inventory_admin_read ON public.inventory
  FOR SELECT TO authenticated
  USING (public.current_admin_role() IN ('super_admin', 'admin', 'staff'));
DROP POLICY IF EXISTS inventory_movements_admin_read ON public.inventory_movements;
CREATE POLICY inventory_movements_admin_read ON public.inventory_movements
  FOR SELECT TO authenticated
  USING (public.current_admin_role() IN ('super_admin', 'admin', 'staff'));

DROP POLICY IF EXISTS carts_owner_access ON public.carts;
CREATE POLICY carts_owner_access ON public.carts
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid() AND guest_token_hash IS NULL);

DROP POLICY IF EXISTS cart_items_owner_access ON public.cart_items;
CREATE POLICY cart_items_owner_access ON public.cart_items
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.carts c
       WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.products p
       WHERE p.id = cart_items.product_id AND p.status = 'active'
    )
    AND (
      cart_items.variant_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.product_variants v
         WHERE v.id = cart_items.variant_id
           AND v.product_id = cart_items.product_id
           AND v.status = 'active'
      )
    )
    AND (
      cart_items.variant_id IS NOT NULL
      OR NOT EXISTS (
        SELECT 1 FROM public.product_variants v
         WHERE v.product_id = cart_items.product_id
           AND v.status = 'active'
      )
    )
  );

DROP POLICY IF EXISTS wishlists_owner_access ON public.wishlists;
CREATE POLICY wishlists_owner_access ON public.wishlists
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS wishlist_items_owner_access ON public.wishlist_items;
CREATE POLICY wishlist_items_owner_access ON public.wishlist_items
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.wishlists w WHERE w.id = wishlist_id AND w.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.wishlists w
       WHERE w.id = wishlist_items.wishlist_id AND w.user_id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.products p
       WHERE p.id = wishlist_items.product_id AND p.status = 'active'
    )
    AND (
      wishlist_items.variant_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.product_variants v
         WHERE v.id = wishlist_items.variant_id
           AND v.product_id = wishlist_items.product_id
           AND v.status = 'active'
      )
    )
    AND (
      wishlist_items.variant_id IS NOT NULL
      OR NOT EXISTS (
        SELECT 1 FROM public.product_variants v
         WHERE v.product_id = wishlist_items.product_id
           AND v.status = 'active'
      )
    )
  );

DROP POLICY IF EXISTS orders_read_own ON public.orders;
CREATE POLICY orders_read_own ON public.orders
  FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS order_items_read_own ON public.order_items;
CREATE POLICY order_items_read_own ON public.order_items
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()));
DROP POLICY IF EXISTS order_status_history_read_own ON public.order_status_history;
CREATE POLICY order_status_history_read_own ON public.order_status_history
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()));
DROP POLICY IF EXISTS payments_read_own ON public.payments;
CREATE POLICY payments_read_own ON public.payments
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()));
DROP POLICY IF EXISTS refunds_read_own ON public.refunds;
CREATE POLICY refunds_read_own ON public.refunds
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()));

DROP POLICY IF EXISTS coupon_redemptions_read_own ON public.coupon_redemptions;
CREATE POLICY coupon_redemptions_read_own ON public.coupon_redemptions
  FOR SELECT TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS reviews_public_read_approved ON public.reviews;
CREATE POLICY reviews_public_read_approved ON public.reviews
  FOR SELECT TO anon, authenticated USING (status = 'approved');
DROP POLICY IF EXISTS reviews_insert_own_pending ON public.reviews;
CREATE POLICY reviews_insert_own_pending ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND status = 'pending'
    AND EXISTS (
      SELECT 1 FROM public.products p
       WHERE p.id = reviews.product_id AND p.status = 'active'
    )
    AND (
      reviews.variant_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.product_variants v
         WHERE v.id = reviews.variant_id
           AND v.product_id = reviews.product_id
           AND v.status = 'active'
      )
    )
  );
DROP POLICY IF EXISTS reviews_update_own_pending ON public.reviews;
CREATE POLICY reviews_update_own_pending ON public.reviews
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND status = 'pending')
  WITH CHECK (user_id = auth.uid() AND status = 'pending');
DROP POLICY IF EXISTS reviews_delete_own_pending ON public.reviews;
CREATE POLICY reviews_delete_own_pending ON public.reviews
  FOR DELETE TO authenticated USING (user_id = auth.uid() AND status = 'pending');

DROP POLICY IF EXISTS admin_users_read_own ON public.admin_users;
CREATE POLICY admin_users_read_own ON public.admin_users
  FOR SELECT TO authenticated USING (user_id = auth.uid());

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON public.categories, public.products, public.product_variants, public.product_images
  TO anon, authenticated;
REVOKE ALL ON public.profiles FROM anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone, avatar_path, marketing_consent) ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.addresses, public.carts, public.cart_items,
  public.wishlists, public.wishlist_items TO authenticated;
REVOKE ALL ON public.reviews FROM anon, authenticated;
GRANT SELECT, DELETE ON public.reviews TO authenticated;
GRANT INSERT (product_id, variant_id, user_id, rating, title, body, status)
  ON public.reviews TO authenticated;
GRANT UPDATE (rating, title, body) ON public.reviews TO authenticated;
GRANT SELECT ON public.inventory, public.inventory_movements, public.orders, public.order_items,
  public.order_status_history, public.payments, public.refunds, public.coupon_redemptions,
  public.admin_users TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.profiles, public.addresses, public.categories, public.products,
  public.product_variants, public.product_images, public.inventory, public.inventory_movements,
  public.carts, public.cart_items, public.wishlists, public.wishlist_items, public.orders,
  public.order_items, public.order_status_history, public.payments, public.refunds, public.coupons,
  public.coupon_redemptions, public.reviews, public.admin_users TO service_role;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('product-images', 'product-images', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('homepage-banners', 'homepage-banners', true, 20971520, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('promotional-media', 'promotional-media', true, 104857600, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm'])
ON CONFLICT (id) DO UPDATE
  SET name = EXCLUDED.name,
      public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS commerce_media_public_read ON storage.objects;
CREATE POLICY commerce_media_public_read ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id IN ('product-images', 'homepage-banners', 'promotional-media'));

DROP POLICY IF EXISTS commerce_media_admin_insert ON storage.objects;
CREATE POLICY commerce_media_admin_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('product-images', 'homepage-banners', 'promotional-media')
    AND public.current_admin_role() IN ('super_admin', 'admin', 'staff')
    AND (
      (bucket_id = 'product-images' AND (storage.foldername(name))[1] = 'products')
      OR (bucket_id = 'homepage-banners' AND (storage.foldername(name))[1] = 'home')
      OR (bucket_id = 'promotional-media' AND (storage.foldername(name))[1] = 'campaigns')
    )
  );

DROP POLICY IF EXISTS commerce_media_admin_update ON storage.objects;
CREATE POLICY commerce_media_admin_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id IN ('product-images', 'homepage-banners', 'promotional-media')
    AND public.current_admin_role() IN ('super_admin', 'admin', 'staff')
    AND (
      (bucket_id = 'product-images' AND (storage.foldername(name))[1] = 'products')
      OR (bucket_id = 'homepage-banners' AND (storage.foldername(name))[1] = 'home')
      OR (bucket_id = 'promotional-media' AND (storage.foldername(name))[1] = 'campaigns')
    )
  )
  WITH CHECK (
    bucket_id IN ('product-images', 'homepage-banners', 'promotional-media')
    AND public.current_admin_role() IN ('super_admin', 'admin', 'staff')
    AND (
      (bucket_id = 'product-images' AND (storage.foldername(name))[1] = 'products')
      OR (bucket_id = 'homepage-banners' AND (storage.foldername(name))[1] = 'home')
      OR (bucket_id = 'promotional-media' AND (storage.foldername(name))[1] = 'campaigns')
    )
  );

DROP POLICY IF EXISTS commerce_media_admin_delete ON storage.objects;
CREATE POLICY commerce_media_admin_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id IN ('product-images', 'homepage-banners', 'promotional-media')
    AND public.current_admin_role() IN ('super_admin', 'admin', 'staff')
    AND (
      (bucket_id = 'product-images' AND (storage.foldername(name))[1] = 'products')
      OR (bucket_id = 'homepage-banners' AND (storage.foldername(name))[1] = 'home')
      OR (bucket_id = 'promotional-media' AND (storage.foldername(name))[1] = 'campaigns')
    )
  );

COMMIT;
