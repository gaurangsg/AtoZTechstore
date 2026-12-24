const { environment } = require('./environment');
const { createClient } = require('@supabase/supabase-js');
const WebSocket = require('ws');

let adminClient;

function createSupabaseAdminClient() {
  const missingVariables = [
    !environment.supabaseUrl && 'SUPABASE_URL',
    !environment.supabaseServiceRoleKey && 'SUPABASE_SERVICE_ROLE_KEY'
  ].filter(Boolean);

  if (missingVariables.length > 0) {
    throw new Error(
      `Supabase admin client configuration is missing: ${missingVariables.join(', ')}. ` +
      'Set these variables in backend/.env or the process environment.'
    );
  }

  try {
    return createClient(environment.supabaseUrl, environment.supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: { transport: WebSocket }
    });
  } catch (error) {
    const reason = error instanceof Error && /websocket/i.test(error.message)
      ? ' The Node.js WebSocket transport could not be initialized.'
      : ' Check SUPABASE_URL and the installed Supabase runtime configuration.';
    throw new Error(`Supabase admin client initialization failed.${reason}`);
  }
}

function getSupabaseAdminClient() {
  if (!adminClient) {
    adminClient = createSupabaseAdminClient();
  }
  return adminClient;
}

module.exports = { createSupabaseAdminClient, getSupabaseAdminClient };
