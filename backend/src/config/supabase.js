const { environment } = require('./environment');
const { createClient } = require('@supabase/supabase-js');
const WebSocket = require('ws');

let adminClient;

function createConfiguredSupabaseClient() {
  const missingVariables = [
    !environment.supabaseUrl && 'SUPABASE_URL',
    !environment.supabaseServiceRoleKey && 'SUPABASE_SERVICE_ROLE_KEY'
  ].filter(Boolean);

  if (missingVariables.length > 0) {
    const error = new Error(
      `Supabase server client configuration is missing: ${missingVariables.join(', ')}. ` +
      'Set these variables in backend/.env or the process environment.'
    );
    error.stage = 'supabase_client_initialization';
    throw error;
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
    const initializationError = new Error(`Supabase server client initialization failed.${reason}`);
    initializationError.stage = 'supabase_client_initialization';
    throw initializationError;
  }
}

function createSupabaseAdminClient() {
  return createConfiguredSupabaseClient();
}

function createSupabaseAuthClient() {
  return createConfiguredSupabaseClient();
}

function getSupabaseAdminClient() {
  if (!adminClient) {
    adminClient = createSupabaseAdminClient();
  }
  return adminClient;
}

module.exports = { createSupabaseAdminClient, createSupabaseAuthClient, getSupabaseAdminClient };
