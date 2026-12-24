const { getSupabaseAdminClient } = require('../../config/supabase');
const repository = require('./repository');

function findAdminRole(userId) {
  return repository.findAdminRole(getSupabaseAdminClient(), userId);
}

function listAdministrators(limit) {
  return repository.listAdministrators(getSupabaseAdminClient(), limit);
}

function listOrders(options) {
  return repository.listOrders(getSupabaseAdminClient(), options);
}

function updateOrder(order) {
  return repository.updateOrder(getSupabaseAdminClient(), order);
}

module.exports = { findAdminRole, listAdministrators, listOrders, updateOrder };
