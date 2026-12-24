const { logger } = require('../config/logger');

function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `No API route matches ${req.method} ${req.originalUrl}`
    }
  });
}

function errorHandler(error, _req, res, _next) {
  const status = Number(error.status) || 500;
  if (status >= 500) {
    logger.error({ err: error }, 'API request failed');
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

module.exports = { notFoundHandler, errorHandler };
