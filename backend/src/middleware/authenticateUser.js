const { getSupabaseAdminClient } = require('../config/supabase');
const { HttpError } = require('../errors/HttpError');

async function authenticateUser(req, _res, next) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return next(new HttpError(401, 'AUTHENTICATION_REQUIRED', 'A valid bearer token is required.'));
  }

  try {
    const { data, error } = await getSupabaseAdminClient().auth.getUser(match[1]);
    if (error) {
      if (error.status === 401 || error.status === 403) {
        return next(new HttpError(401, 'INVALID_TOKEN', 'The bearer token is invalid or expired.'));
      }

      const authError = new HttpError(
        503,
        'AUTHENTICATION_UNAVAILABLE',
        'Authentication is temporarily unavailable.',
        true
      );
      authError.cause = error;
      return next(authError);
    }

    if (!data.user) {
      return next(new HttpError(401, 'INVALID_TOKEN', 'The bearer token is invalid or expired.'));
    }

    req.authUser = { id: data.user.id, email: data.user.email || null };
    return next();
  } catch (error) {
    return next(error);
  }
}

function optionalAuthenticateUser(req, res, next) {
  if (!req.get('authorization')) {
    req.authUser = null;
    return next();
  }

  return authenticateUser(req, res, next);
}

module.exports = { authenticateUser, optionalAuthenticateUser };
