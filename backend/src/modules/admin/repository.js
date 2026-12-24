const { unwrapQueryResult } = require('../../repositories/queryResult');
const { HttpError } = require('../../errors/HttpError');

async function findAdminRole(client, userId) {
  const result = await client
    .from('admin_users')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle();

  return unwrapQueryResult(result, 'Failed to retrieve administrator role.');
}

async function listAdministrators(client, limit) {
  const result = await client
    .from('admin_users')
    .select('user_id, role, granted_by, created_at, updated_at')
    .order('created_at', { ascending: true })
    .limit(limit);

  return unwrapQueryResult(result, 'Failed to retrieve administrator accounts.');
}

async function listCustomers(client, options) {
  const result = await client
    .from('profiles')
    .select('id, email, full_name, phone, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(options.offset, options.offset + options.limit - 1);

  const customers = unwrapQueryResult(result, 'Failed to retrieve customer accounts.');
  return { customers, total: result.count || 0 };
}

async function listOrders(client, options) {
  let ordersQuery = client
    .from('orders')
    .select(`
      id, order_number, user_id, guest_email, status, payment_status, currency,
      subtotal, discount_total, tax_total, delivery_fee, grand_total,
      shipping_address_snapshot, customer_note, placed_at, created_at, updated_at,
      order_items(
        id, product_name_snapshot, product_sku_snapshot, variant_name_snapshot,
        variant_attributes_snapshot, unit_price, quantity, line_total
      ),
      payments(id, method, provider, amount, currency, status, created_at)
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(options.offset, options.offset + options.limit - 1);

  if (options.status) {
    ordersQuery = ordersQuery.eq('status', options.status);
  }

  const [ordersResult, totalResult, pendingResult, paidResult] = await Promise.all([
    ordersQuery,
    client.from('orders').select('id', { count: 'exact', head: true }),
    client.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending_payment'),
    client.from('orders').select('id', { count: 'exact', head: true }).eq('payment_status', 'paid')
  ]);

  const orders = unwrapQueryResult(ordersResult, 'Failed to retrieve administrator orders.');
  unwrapQueryResult(totalResult, 'Failed to count administrator orders.');
  unwrapQueryResult(pendingResult, 'Failed to count pending administrator orders.');
  unwrapQueryResult(paidResult, 'Failed to count paid administrator orders.');

  return {
    orders,
    total: ordersResult.count || 0,
    summary: {
      total: totalResult.count || 0,
      awaitingPayment: pendingResult.count || 0,
      paid: paidResult.count || 0
    }
  };
}

async function updateOrder(client, { orderId, status, paymentStatus, changedBy }) {
  const result = await client.rpc('update_admin_order', {
    p_order_id: orderId,
    p_status: status,
    p_payment_status: paymentStatus,
    p_changed_by: changedBy
  });

  if (result.error?.code === 'P0002') {
    throw new HttpError(404, 'ORDER_NOT_FOUND', 'The order was not found.');
  }

  return unwrapQueryResult(result, 'Failed to update administrator order.');
}

module.exports = { findAdminRole, listAdministrators, listCustomers, listOrders, updateOrder };
