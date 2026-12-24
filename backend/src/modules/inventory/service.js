const { getSupabaseAdminClient } = require('../../config/supabase');
const repository = require('./repository');

function findProductInventory(productId) {
  return repository.findProductInventory(getSupabaseAdminClient(), productId);
}

function findVariantInventory(variantId) {
  return repository.findVariantInventory(getSupabaseAdminClient(), variantId);
}

function listMovements(productId, limit) {
  return repository.listMovements(getSupabaseAdminClient(), productId, limit);
}

module.exports = { findProductInventory, findVariantInventory, listMovements };
