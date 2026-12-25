const test = require('node:test');
const assert = require('node:assert/strict');
const { environment } = require('../src/config/environment');
const { createSupabaseAdminClient, createSupabaseAuthClient, getSupabaseAdminClient } = require('../src/config/supabase');
const { unwrapQueryResult } = require('../src/repositories/queryResult');
const { errorHandler, safeDiagnosticText } = require('../src/middleware/errorHandler');
const { logger } = require('../src/config/logger');

test('query errors preserve all Supabase fields, including schema conversion', () => {
  const supabaseError = {
    code: '42501',
    message: 'permission denied',
    details: 'role lacks permission',
    hint: 'check execute grant'
  };
  assert.throws(() => unwrapQueryResult({ error: supabaseError }, 'failed'), error => {
    assert.deepEqual(error.supabase, supabaseError);
    return true;
  });

  const schemaError = { ...supabaseError, code: '42P01' };
  assert.throws(() => unwrapQueryResult({ error: schemaError }, 'failed'), error => {
    assert.equal(error.code, 'DATABASE_NOT_READY');
    assert.deepEqual(error.supabase, schemaError);
    return true;
  });
});

test('server error log includes request ID and stage, redacts sensitive diagnostics, and keeps generic response', () => {
  const originalError = logger.error;
  let logged;
  logger.error = fields => { logged = fields; };
  const response = {
    statusCode: null,
    body: null,
    status(value) { this.statusCode = value; return this; },
    json(value) { this.body = value; return this; }
  };
  const requestId = '123e4567-e89b-42d3-a456-426614174000';
  try {
    errorHandler(Object.assign(new Error('RPC failed'), {
      stage: 'rpc_execution',
      supabase: {
        code: '42501',
        message: 'blocked bearer eyJabcdefghijk.abc.def',
        details: 'customer@example.com +1 415 555 1212',
        hint: 'https://user:password@db.example.test/path'
      }
    }), { requestId }, response, () => {});
  } finally {
    logger.error = originalError;
  }

  assert.equal(logged.requestId, requestId);
  assert.equal(logged.stage, 'rpc_execution');
  assert.equal(logged.supabase.code, '42501');
  assert.doesNotMatch(JSON.stringify(logged), /eyJabcdefghijk|customer@example\.com|415 555 1212|user:password|db\.example\.test/);
  assert.equal(response.statusCode, 500);
  assert.deepEqual(response.body, { error: { code: 'INTERNAL_ERROR', message: 'An unexpected server error occurred.' } });
  assert.equal(safeDiagnosticText('safe database error'), 'safe database error');
});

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

test('auth sessions cannot replace the singleton admin client session', () => {
  const adminClient = getSupabaseAdminClient();
  const authClient = createSupabaseAuthClient();

  assert.notStrictEqual(authClient, adminClient);
  assert.notStrictEqual(createSupabaseAuthClient(), adminClient);
});
