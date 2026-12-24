const { getSupabaseAdminClient } = require('../../config/supabase');
const repository = require('./repository');

function findActiveCart(userId) {
  return repository.findActiveCart(getSupabaseAdminClient(), userId);
}

module.exports = { findActiveCart };
