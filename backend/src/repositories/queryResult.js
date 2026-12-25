const { HttpError } = require('../errors/HttpError');

function getSupabaseDiagnostics(error) {
  if (!error || typeof error !== 'object') return undefined;
  return {
    code: typeof error.code === 'string' ? error.code : null,
    message: typeof error.message === 'string' ? error.message : null,
    details: typeof error.details === 'string' ? error.details : null,
    hint: typeof error.hint === 'string' ? error.hint : null
  };
}

function unwrapQueryResult(result, operation) {
  if (result.error) {
    const supabaseDiagnostics = getSupabaseDiagnostics(result.error);
    if (['42P01', '42703', 'PGRST204', 'PGRST205'].includes(result.error.code)) {
      const error = new HttpError(
        503,
        'DATABASE_NOT_READY',
        'The commerce database migrations have not been applied.',
        true
      );
      error.supabase = supabaseDiagnostics;
      throw error;
    }

    const error = new Error(operation);
    error.supabase = supabaseDiagnostics;
    throw error;
  }

  return result.data;
}

module.exports = { unwrapQueryResult, getSupabaseDiagnostics };
