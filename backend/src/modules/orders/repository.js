const { unwrapQueryResult } = require('../../repositories/queryResult');

async function listCustomerOrders(client, userId, options) {
  const result = await client
    .from('orders')
    .select(`
      id, order_number, status, payment_status, currency, subtotal, discount_total,
      tax_total, delivery_fee, grand_total, shipping_address_snapshot,
      billing_address_snapshot, placed_at, created_at, updated_at,
      order_items(
        id, product_id, variant_id, product_name_snapshot, product_sku_snapshot,
        variant_name_snapshot, variant_attributes_snapshot, unit_price, quantity,
        discount_amount, tax_amount, line_total
      ),
      payments(id, method, provider, amount, currency, status, created_at),
      refunds(id, payment_id, amount, status, reason, created_at),
      order_status_history(id, previous_status, new_status, note, created_at)
    `, { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(options.offset, options.offset + options.limit - 1);

  const orders = unwrapQueryResult(result, 'Failed to retrieve customer orders.');
  return { orders, total: result.count };
}

module.exports = { listCustomerOrders };
