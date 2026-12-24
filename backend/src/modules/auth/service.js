const { getSupabaseAdminClient } = require('../../config/supabase');
const { HttpError } = require('../../errors/HttpError');

function formatSession(session) {
  if (!session) {
    return null;
  }

  return {
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    expiresAt: session.expires_at,
    tokenType: session.token_type
  };
}

function providerError(error, operation) {
  if (error.status === 429) {
    return new HttpError(429, 'AUTH_RATE_LIMITED', 'Too many authentication attempts. Please try again later.');
  }

  if (error.status >= 500) {
    return new HttpError(503, 'AUTHENTICATION_UNAVAILABLE', 'Authentication is temporarily unavailable.', true);
  }

  if (operation === 'login') {
    return new HttpError(401, 'INVALID_CREDENTIALS', 'The email or password is incorrect.');
  }

  if (operation === 'refresh') {
    return new HttpError(401, 'INVALID_SESSION', 'The session has expired. Please sign in again.');
  }

  return new HttpError(400, 'REGISTRATION_REJECTED', 'The registration could not be completed. Check your details and try again.');
}

function createAuthService(clientFactory = getSupabaseAdminClient) {
  return {
    async register({ fullName, email, password }) {
      const client = clientFactory();
      const { error: schemaError } = await client.from('profiles').select('id').limit(0);
      if (schemaError) {
        const code = ['42P01', '42703', 'PGRST204', 'PGRST205'].includes(schemaError.code)
          ? 'DATABASE_NOT_READY'
          : 'DATABASE_UNAVAILABLE';
        const message = code === 'DATABASE_NOT_READY'
          ? 'The customer database migrations must be applied before registration.'
          : 'The customer data store is temporarily unavailable.';
        throw new HttpError(503, code, message, true);
      }

      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } }
      });

      if (error) {
        throw providerError(error, 'register');
      }

      if (!data.user) {
        throw new HttpError(503, 'AUTHENTICATION_UNAVAILABLE', 'Authentication is temporarily unavailable.', true);
      }

      return {
        user: data.session ? { id: data.user.id, email: data.user.email || email } : null,
        session: formatSession(data.session),
        confirmationRequired: !data.session
      };
    },

    async login({ email, password }) {
      const { data, error } = await clientFactory().auth.signInWithPassword({ email, password });

      if (error) {
        throw providerError(error, 'login');
      }

      if (!data.user || !data.session) {
        throw new HttpError(401, 'INVALID_CREDENTIALS', 'The email or password is incorrect.');
      }

      return {
        user: { id: data.user.id, email: data.user.email || email },
        session: formatSession(data.session)
      };
    },

    async refresh({ refreshToken }) {
      const { data, error } = await clientFactory().auth.refreshSession({ refresh_token: refreshToken });

      if (error) {
        throw providerError(error, 'refresh');
      }

      if (!data.user || !data.session) {
        throw new HttpError(401, 'INVALID_SESSION', 'The session has expired. Please sign in again.');
      }

      return {
        user: { id: data.user.id, email: data.user.email || null },
        session: formatSession(data.session)
      };
    }
  };
}

module.exports = { ...createAuthService(), createAuthService };
