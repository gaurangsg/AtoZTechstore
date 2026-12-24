const { getSupabaseAdminClient } = require('../../config/supabase');
const repository = require('./repository');

function findWishlist(userId) {
  return repository.findWishlist(getSupabaseAdminClient(), userId);
}

module.exports = { findWishlist };
