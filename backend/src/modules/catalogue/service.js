const { getSupabaseAdminClient } = require('../../config/supabase');
const repository = require('./repository');

function listCategories() {
  return repository.listCategories(getSupabaseAdminClient());
}

function listProducts(options) {
  return repository.listProducts(getSupabaseAdminClient(), options);
}

function findProductBySlug(slug) {
  return repository.findProductBySlug(getSupabaseAdminClient(), slug);
}

module.exports = { listCategories, listProducts, findProductBySlug };
