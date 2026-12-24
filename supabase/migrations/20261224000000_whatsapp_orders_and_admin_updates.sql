BEGIN;

CREATE OR REPLACE FUNCTION public.create_whatsapp_order(
  p_user_id uuid,
  p_guest_email text,
  p_customer_snapshot jsonb,
  p_customer_note text,
  p_payment_method text,
  p_items jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order public.orders;
  v_item jsonb;
  v_price numeric(12, 2);
  v_quantity integer;
  v_subtotal numeric(12, 2) := 0;
  v_provider text;
  v_payment_method text;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN
    RAISE EXCEPTION 'This operation is available only through the trusted checkout service.'
      USING ERRCODE = '42501';
  END IF;

  IF p_customer_snapshot IS NULL OR jsonb_typeof(p_customer_snapshot) <> 'object' THEN
    RAISE EXCEPTION 'Customer details must be an object.' USING ERRCODE = '22023';
  END IF;

  IF p_payment_method NOT IN ('cod', 'upi') THEN
    RAISE EXCEPTION 'Choose a supported payment method.' USING ERRCODE = '22023';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'At least one order item is required.' USING ERRCODE = '22023';
  END IF;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_price := round((v_item->>'unitPricePaise')::numeric / 100, 2);
    v_quantity := (v_item->>'quantity')::integer;
    IF v_price < 0 OR v_quantity < 1 OR v_quantity > 25 THEN
      RAISE EXCEPTION 'An order item has an invalid price or quantity.' USING ERRCODE = '22023';
    END IF;
    v_subtotal := v_subtotal + (v_price * v_quantity);
  END LOOP;

  PERFORM set_config('request.jwt.claim.sub', coalesce(p_user_id::text, ''), true);

  INSERT INTO public.orders (
    user_id, guest_email, status, payment_status, currency, subtotal,
    discount_total, tax_total, delivery_fee, grand_total,
    shipping_address_snapshot, customer_note, placed_at
  )
  VALUES (
    p_user_id, p_guest_email, 'pending_payment', 'pending', 'INR', v_subtotal,
    0, 0, 0, v_subtotal, p_customer_snapshot, p_customer_note, now()
  )
  RETURNING * INTO v_order;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_price := round((v_item->>'unitPricePaise')::numeric / 100, 2);
    v_quantity := (v_item->>'quantity')::integer;
    INSERT INTO public.order_items (
      order_id, product_name_snapshot, product_sku_snapshot,
      variant_name_snapshot, variant_attributes_snapshot,
      unit_price, quantity, discount_amount, tax_amount, line_total
    )
    VALUES (
      v_order.id,
      v_item->>'productName',
      v_item->>'productSku',
      v_item->>'variantName',
      jsonb_build_object(
        'pricePendingConfirmation',
        coalesce((v_item->>'pricePendingConfirmation')::boolean, false)
      ),
      v_price,
      v_quantity,
      0,
      0,
      v_price * v_quantity
    );
  END LOOP;

  v_payment_method := CASE WHEN p_payment_method = 'cod' THEN 'cod' ELSE 'online' END;
  v_provider := CASE WHEN p_payment_method = 'cod' THEN 'cash_on_delivery' ELSE 'manual_upi_whatsapp' END;

  INSERT INTO public.payments (order_id, method, provider, amount, currency, status, metadata)
  VALUES (
    v_order.id, v_payment_method, v_provider, v_order.grand_total, v_order.currency,
    'pending', jsonb_build_object('customerChoice', p_payment_method)
  );

  RETURN jsonb_build_object(
    'id', v_order.id,
    'orderNumber', v_order.order_number,
    'status', v_order.status,
    'paymentStatus', v_order.payment_status,
    'paymentMethod', p_payment_method,
    'currency', v_order.currency,
    'grandTotal', v_order.grand_total
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.update_admin_order(
  p_order_id uuid,
  p_status text,
  p_payment_status text,
  p_changed_by uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order public.orders;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN
    RAISE EXCEPTION 'This operation is available only through the trusted admin service.'
      USING ERRCODE = '42501';
  END IF;

  IF p_status NOT IN ('pending_payment', 'placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned')
     OR p_payment_status NOT IN ('pending', 'paid', 'failed', 'partially_refunded', 'refunded') THEN
    RAISE EXCEPTION 'Choose a valid order and payment status.' USING ERRCODE = '22023';
  END IF;

  PERFORM set_config('request.jwt.claim.sub', coalesce(p_changed_by::text, ''), true);

  UPDATE public.orders
  SET status = p_status, payment_status = p_payment_status
  WHERE id = p_order_id
  RETURNING * INTO v_order;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'The order was not found.' USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.payments
  SET status = p_payment_status
  WHERE order_id = p_order_id;

  RETURN jsonb_build_object(
    'id', v_order.id,
    'orderNumber', v_order.order_number,
    'status', v_order.status,
    'paymentStatus', v_order.payment_status,
    'updatedAt', v_order.updated_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_whatsapp_order(uuid, text, jsonb, text, text, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_admin_order(uuid, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_whatsapp_order(uuid, text, jsonb, text, text, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.update_admin_order(uuid, text, text, uuid) TO service_role;

COMMIT;
