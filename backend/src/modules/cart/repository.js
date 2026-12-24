const { unwrapQueryResult } = require('../../repositories/queryResult');

async function findActiveCart(client, userId) {
  const result = await client
    .from('carts')
    .select(`
      id, status, currency, expires_at, created_at, updated_at,
      cart_items(
        id, product_id, variant_id, quantity, created_at, updated_at,
        products(id, name, slug, brand, sku, price, compare_at_price, status),
        product_variants(id, name, sku, attributes, price, compare_at_price, status)
      )
    `)
    .eq('user_id', userId)
    .eq('status', 'active')
    .maybeSingle();

  return unwrapQueryResult(result, 'Failed to retrieve the customer cart.');
}

module.exports = { findActiveCart };
