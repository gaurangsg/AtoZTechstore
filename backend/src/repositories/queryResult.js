const { HttpError } = require('../errors/HttpError');

function unwrapQueryResult(result, operation) {
  if (result.error) {
    if (['42P01', '42703', 'PGRST204', 'PGRST205'].includes(result.error.code)) {
      throw new HttpError(
        503,
        'DATABASE_NOT_READY',
        'The commerce database migrations have not been applied.',
        true
      );
    }

    const error = new Error(operation);
    error.cause = result.error;
    throw error;
  }

  return result.data;
}

module.exports = { unwrapQueryResult };
