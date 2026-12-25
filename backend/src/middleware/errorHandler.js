const { logger } = require('../config/logger');

const sensitivePattern = /(?:bearer\s+\S+|(?:access|refresh|service[_ -]?role)?[_ -]?token\s*[:=]\s*\S+|(?:api[_ -]?key|password|secret)\s*[:=]\s*\S+|https?:\/\/\S+)/ig;
const credentialPattern = /\b(?:eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+|sb_(?:secret|publishable)_[A-Za-z0-9_-]+)\b/g;

function safeDiagnosticText(value) {
  if (typeof value !== 'string') return null;
  return value.replace(sensitivePattern, '[REDACTED] ')
    .replace(credentialPattern, '[REDACTED]')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/ig, '[REDACTED_EMAIL]')
    .replace(/(?<!\w)\+?[0-9][0-9 ().-]{7,}[0-9](?!\w)/g, '[REDACTED_PHONE]')
    .slice(0, 1000);
}

function safeSupabaseDiagnostics(value) {
  if (!value || typeof value !== 'object') return undefined;
  return {
    code: typeof value.code === 'string' ? value.code.slice(0, 64) : null,
    message: safeDiagnosticText(value.message),
    details: safeDiagnosticText(value.details),
    hint: safeDiagnosticText(value.hint)
  };
}

function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `No API route matches ${req.method} ${req.originalUrl}`
    }
  });
}

function errorHandler(error, req, res, _next) {
  const status = Number(error.status) || 500;
  const stage = error.stage || req.failureStage || 'request_processing';
  if (status >= 500 || ['authentication', 'validation', 'checkout_service', 'supabase_client_initialization', 'rpc_execution'].includes(stage)) {
    logger.error({
      requestId: req.requestId || null,
      stage,
      errorCode: typeof error.code === 'string' ? error.code : null,
      errorMessage: safeDiagnosticText(error.message),
      supabase: safeSupabaseDiagnostics(error.supabase)
    }, 'API request failed');
  }

  res.status(status).json({
    error: {
      code: error.code || 'INTERNAL_ERROR',
      message: error.expose ? error.message : status >= 500
        ? 'An unexpected server error occurred.'
        : error.message
    }
  });
}

module.exports = { notFoundHandler, errorHandler, safeDiagnosticText, safeSupabaseDiagnostics };
