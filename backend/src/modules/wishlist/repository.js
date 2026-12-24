const { unwrapQueryResult } = require('../../repositories/queryResult');

async function findWishlist(client, userId) {
  const result = await client
    .from('wishlists')
    .select(`
      id, created_at, updated_at,
      wishlist_items(
        id, product_id, variant_id, created_at,
        products(id, name, slug, brand, status, sku, price, compare_at_price),
        product_variants(id, name, sku, attributes, status, price, compare_at_price)
      )
    `)
    .eq('user_id', userId)
    .maybeSingle();

  return unwrapQueryResult(result, 'Failed to retrieve the customer wishlist.');
}

module.exports = { findWishlist };
