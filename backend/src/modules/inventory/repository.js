const { unwrapQueryResult } = require('../../repositories/queryResult');

async function findProductInventory(client, productId) {
  const result = await client
    .from('inventory')
    .select('id, product_id, variant_id, on_hand, reserved, updated_at')
    .eq('product_id', productId)
    .order('variant_id', { ascending: true });

  return unwrapQueryResult(result, 'Failed to retrieve product inventory.');
}

async function findVariantInventory(client, variantId) {
  const result = await client
    .from('inventory')
    .select('id, product_id, variant_id, on_hand, reserved, updated_at')
    .eq('variant_id', variantId)
    .maybeSingle();

  return unwrapQueryResult(result, 'Failed to retrieve variant inventory.');
}

async function listMovements(client, productId, limit) {
  const result = await client
    .from('inventory_movements')
    .select('id, product_id, variant_id, movement_type, quantity_delta, reference_type, reference_id, note, created_by, created_at')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
    .limit(limit);

  return unwrapQueryResult(result, 'Failed to retrieve inventory movements.');
}

module.exports = { findProductInventory, findVariantInventory, listMovements };
