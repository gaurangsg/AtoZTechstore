const { getSupabaseAdminClient } = require('../../config/supabase');
const repository = require('./repository');

function findProfile(userId) {
  return repository.findProfile(getSupabaseAdminClient(), userId);
}

function listAddresses(userId) {
  return repository.listAddresses(getSupabaseAdminClient(), userId);
}

module.exports = { findProfile, listAddresses };
