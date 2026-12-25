const { getSupabaseAdminClient } = require('../config/supabase');
const { HttpError } = require('../errors/HttpError');

async function authenticateUser(req, _res, next) {
  req.failureStage = 'authentication';
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    const error = new HttpError(401, 'AUTHENTICATION_REQUIRED', 'A valid bearer token is required.');
    error.stage = 'authentication';
    return next(error);
  }

  try {
    const { data, error } = await getSupabaseAdminClient().auth.getUser(match[1]);
    if (error) {
      if (error.status === 401 || error.status === 403) {
        const authError = new HttpError(401, 'INVALID_TOKEN', 'The bearer token is invalid or expired.');
        authError.stage = 'authentication';
        return next(authError);
      }

      const authError = new HttpError(
        503,
        'AUTHENTICATION_UNAVAILABLE',
        'Authentication is temporarily unavailable.',
        true
      );
      authError.cause = error;
      authError.stage = 'authentication';
      return next(authError);
    }

    if (!data.user) {
      const authError = new HttpError(401, 'INVALID_TOKEN', 'The bearer token is invalid or expired.');
      authError.stage = 'authentication';
      return next(authError);
    }

    req.authUser = { id: data.user.id, email: data.user.email || null };
    req.failureStage = undefined;
    return next();
  } catch (error) {
    error.stage = error.stage || 'authentication';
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
