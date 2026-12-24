const { getSupabaseAdminClient } = require('../../config/supabase');
const repository = require('./repository');

function listCustomerOrders(userId, options) {
  return repository.listCustomerOrders(getSupabaseAdminClient(), userId, options);
}

module.exports = { listCustomerOrders };
