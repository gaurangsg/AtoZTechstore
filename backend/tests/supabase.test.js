const test = require('node:test');
const assert = require('node:assert/strict');
const { environment } = require('../src/config/environment');
const { createSupabaseAdminClient } = require('../src/config/supabase');

test('admin client reports missing Supabase environment variables', () => {
  const originalUrl = environment.supabaseUrl;
  const originalKey = environment.supabaseServiceRoleKey;
  environment.supabaseUrl = '';
  environment.supabaseServiceRoleKey = '';

  try {
    assert.throws(
      () => createSupabaseAdminClient(),
      /SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY/
    );
  } finally {
    environment.supabaseUrl = originalUrl;
    environment.supabaseServiceRoleKey = originalKey;
  }
});

test('admin client initializes with the Node.js WebSocket transport', () => {
  const originalUrl = environment.supabaseUrl;
  const originalKey = environment.supabaseServiceRoleKey;
  environment.supabaseUrl = 'https://project.supabase.co';
  environment.supabaseServiceRoleKey = 'test-service-role-key';

  try {
    const client = createSupabaseAdminClient();
    assert.ok(client);
    assert.ok(client.auth);
    assert.ok(client.realtime);
  } finally {
    environment.supabaseUrl = originalUrl;
    environment.supabaseServiceRoleKey = originalKey;
  }
});
