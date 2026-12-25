const { createSupabaseAuthClient, getSupabaseAdminClient } = require('../../config/supabase');
const { environment } = require('../../config/environment');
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
    const providerCode = String(error.code || error.error_code || '').toLowerCase();
    const providerMessage = String(error.message || '').toLowerCase();
    if (providerCode === 'email_not_confirmed' || providerMessage.includes('email not confirmed')) {
      return new HttpError(403, 'EMAIL_NOT_CONFIRMED', 'Please confirm your email address using the link we sent, then sign in.');
    }

    return new HttpError(401, 'INVALID_CREDENTIALS', 'The email or password is incorrect.');
  }

  if (operation === 'refresh') {
    return new HttpError(401, 'INVALID_SESSION', 'The session has expired. Please sign in again.');
  }

  if (operation === 'password-reset') {
    return new HttpError(503, 'PASSWORD_RESET_UNAVAILABLE', 'Password reset is temporarily unavailable.', true);
  }

  return new HttpError(400, 'REGISTRATION_REJECTED', 'The registration could not be completed. Check your details and try again.');
}

function createAuthService(clientFactory = createSupabaseAuthClient, adminClientFactory = getSupabaseAdminClient) {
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
    },

    async requestPasswordReset({ email }) {
      const configuredOrigin = environment.corsOrigin.split(',')[0].trim();
      const redirectBase = configuredOrigin && configuredOrigin !== '*' ? configuredOrigin : 'http://localhost:5173';
      const redirectTo = new URL('/password-reset', redirectBase).toString();
      const { error } = await clientFactory().auth.resetPasswordForEmail(email, { redirectTo });
      if (error) throw providerError(error, 'password-reset');
      return { accepted: true };
    },

    async updatePassword({ userId, password }) {
      const { data, error } = await adminClientFactory().auth.admin.updateUserById(userId, { password });
      if (error) {
        throw new HttpError(400, 'PASSWORD_UPDATE_REJECTED', 'The new password could not be saved. Please request a fresh reset link.');
      }
      if (!data.user) {
        throw new HttpError(503, 'AUTHENTICATION_UNAVAILABLE', 'Authentication is temporarily unavailable.', true);
      }
      return { updated: true };
    }
  };
}

module.exports = { ...createAuthService(), createAuthService };
