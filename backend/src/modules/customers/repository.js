const { unwrapQueryResult } = require('../../repositories/queryResult');

async function findProfile(client, userId) {
  const result = await client
    .from('profiles')
    .select('id, email, full_name, phone, avatar_path, marketing_consent, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  return unwrapQueryResult(result, 'Failed to retrieve the customer profile.');
}

async function listAddresses(client, userId) {
  const result = await client
    .from('addresses')
    .select('id, address_type, recipient_name, phone, address_line_1, address_line_2, locality, city, region, postal_code, country_code, delivery_instructions, is_default, created_at, updated_at')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });

  return unwrapQueryResult(result, 'Failed to retrieve customer addresses.');
}

module.exports = { findProfile, listAddresses };
