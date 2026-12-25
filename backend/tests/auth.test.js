const test = require('node:test');
const assert = require('node:assert/strict');
const { createAuthService } = require('../src/modules/auth/service');
const app = require('../src/app');

async function withServer(run) {
  const server = app.listen(0);
  const address = server.address();

  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

test('registration creates a Supabase user with full-name metadata', async () => {
  let received;
  const service = createAuthService(() => ({
    from: () => ({ select: () => ({ limit: async () => ({ error: null }) }) }),
    auth: {
      signUp: async input => {
        received = input;
        return {
          data: {
            user: { id: 'user-id', email: input.email },
            session: {
              access_token: 'access-token',
              refresh_token: 'refresh-token',
              expires_at: 123,
              token_type: 'bearer'
            }
          },
          error: null
        };
      }
    }
  }));

  const result = await service.register({
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    password: 'strong-password'
  });

  assert.deepEqual(received, {
    email: 'ada@example.com',
    password: 'strong-password',
    options: { data: { full_name: 'Ada Lovelace' } }
  });
  assert.equal(result.user.id, 'user-id');
  assert.equal(result.session.accessToken, 'access-token');
  assert.equal(result.session.refreshToken, 'refresh-token');
  assert.equal(result.confirmationRequired, false);
});

test('registration reports email confirmation when Supabase does not issue a session', async () => {
  const service = createAuthService(() => ({
    from: () => ({ select: () => ({ limit: async () => ({ error: null }) }) }),
    auth: {
      signUp: async () => ({
        data: { user: { id: 'user-id', email: 'ada@example.com' }, session: null },
        error: null
      })
    }
  }));

  const result = await service.register({
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    password: 'strong-password'
  });

  assert.equal(result.session, null);
  assert.equal(result.confirmationRequired, true);
  assert.equal(result.user, null);
});

test('registration does not create an auth user before the profile schema exists', async () => {
  let signUpCalled = false;
  const service = createAuthService(() => ({
    from: () => ({
      select: () => ({
        limit: async () => ({ error: { code: 'PGRST205' } })
      })
    }),
    auth: {
      signUp: async () => {
        signUpCalled = true;
        return { data: {}, error: null };
      }
    }
  }));

  await assert.rejects(
    service.register({
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'strong-password'
    }),
    error => error.status === 503 && error.code === 'DATABASE_NOT_READY'
  );
  assert.equal(signUpCalled, false);
});

test('sign-in rejects invalid credentials without exposing provider details', async () => {
  const service = createAuthService(() => ({
    auth: {
      signInWithPassword: async () => ({
        data: { user: null, session: null },
        error: { status: 400, message: 'provider detail' }
      })
    }
  }));

  await assert.rejects(
    service.login({ email: 'ada@example.com', password: 'wrong-password' }),
    error => error.status === 401 && error.message === 'The email or password is incorrect.'
  );
});

test('sign-in explains when the account email still needs confirmation', async () => {
  const service = createAuthService(() => ({
    auth: {
      signInWithPassword: async () => ({
        data: { user: null, session: null },
        error: { status: 400, code: 'email_not_confirmed', message: 'Email not confirmed' }
      })
    }
  }));

  await assert.rejects(
    service.login({ email: 'ada@example.com', password: 'strong-password' }),
    error => error.status === 403 && error.code === 'EMAIL_NOT_CONFIRMED'
  );
});

test('session refresh returns the rotated Supabase session', async () => {
  const service = createAuthService(() => ({
    auth: {
      refreshSession: async input => ({
        data: {
          user: { id: 'user-id', email: 'ada@example.com' },
          session: {
            access_token: 'new-access-token',
            refresh_token: 'new-refresh-token',
            expires_at: 456,
            token_type: 'bearer'
          }
        },
        error: null,
        input
      })
    }
  }));

  const result = await service.refresh({ refreshToken: 'old-refresh-token' });

  assert.equal(result.session.accessToken, 'new-access-token');
  assert.equal(result.session.refreshToken, 'new-refresh-token');
});

test('password reset sends a recovery link to the configured storefront route', async () => {
  let received;
  const service = createAuthService(() => ({
    auth: {
      resetPasswordForEmail: async (email, options) => {
        received = { email, options };
        return { error: null };
      }
    }
  }));

  const result = await service.requestPasswordReset({ email: 'ada@example.com' });

  assert.equal(result.accepted, true);
  assert.equal(received.email, 'ada@example.com');
  assert.match(received.options.redirectTo, /\/password-reset$/);
});

test('password reset confirmation updates only the authenticated account', async () => {
  let received;
  const service = createAuthService(() => ({}), () => ({
    auth: {
      admin: {
        updateUserById: async (userId, attributes) => {
          received = { userId, attributes };
          return { data: { user: { id: userId } }, error: null };
        }
      }
    }
  }));

  const result = await service.updatePassword({ userId: 'verified-user-id', password: 'new-test-password' });

  assert.deepEqual(result, { updated: true });
  assert.deepEqual(received, {
    userId: 'verified-user-id',
    attributes: { password: 'new-test-password' }
  });
});

test('registration rejects invalid bodies before contacting Supabase', async () => {
  await withServer(async baseUrl => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'ada@example.com', password: 'short' })
    });

    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.error.code, 'INVALID_BODY');
  });
});
